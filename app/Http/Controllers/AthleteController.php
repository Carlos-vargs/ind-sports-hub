<?php

namespace App\Http\Controllers;

use App\Enums\NicaraguaDepartment;
use App\Http\Requests\AthleteRequest;
use App\Http\Requests\AthleteTransferRequest;
use App\Models\Athlete;
use App\Models\Federation;
use App\Models\SportsCategory;
use App\Models\SportsDocument;
use App\Services\AthleteHistory;
use App\Services\AthletePdfReport;
use App\Services\AthletePoints;
use App\Services\AthleteTransfer;
use App\Services\CompetitionRecords;
use App\Services\ReportBranding;
use App\Services\SportsDocuments;
use App\Support\FederationAccess;
use App\Support\InstitutionalDate;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AthleteController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'federation_id' => ['nullable', 'integer', 'exists:federations,id'],
            'status' => ['nullable', 'in:active,inactive'],
            'from' => ['nullable', 'required_with:to', 'date_format:Y-m-d'],
            'to' => ['nullable', 'required_with:from', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);
        $search = trim((string) ($filters['search'] ?? ''));
        $filters = ['search' => $search, 'federation_id' => isset($filters['federation_id']) ? (int) $filters['federation_id'] : null,
            'status' => $filters['status'] ?? null, 'from' => $filters['from'] ?? null, 'to' => $filters['to'] ?? null];
        $query = FederationAccess::constrain(Athlete::query(), $request->user())
            ->when($filters['federation_id'], fn ($q, $id) => $q->where('federation_id', $id))
            ->when($filters['from'], fn ($q, $from) => $q->where('created_at', '>=', InstitutionalDate::startUtc($from)))
            ->when($filters['to'], fn ($q, $to) => $q->where('created_at', '<', InstitutionalDate::startUtc($to)->addDay()));
        foreach (preg_split('/\s+/', $search, -1, PREG_SPLIT_NO_EMPTY) ?: [] as $term) {
            $pattern = '%'.mb_strtolower($term).'%';
            $query->where(fn ($q) => $q->whereRaw('LOWER(first_name) LIKE ?', [$pattern])
                ->orWhereRaw('LOWER(last_name) LIKE ?', [$pattern])
                ->orWhereRaw('LOWER(discipline) LIKE ?', [$pattern]));
        }

        $counts = $this->athleteCounts(clone $query);
        $athletes = $query->with('federation:id,name,acronym')
            ->when($filters['status'], fn ($q, $status) => $q->where('status', $status))
            ->orderBy('first_name')->orderBy('last_name')->orderBy('id')
            ->paginate(20, ['id', 'federation_id', 'first_name', 'last_name', 'discipline', 'category', 'status', 'age', 'birth_date'])->appends($filters);
        $scores = app(AthletePoints::class)->forAthletes($athletes->getCollection());
        $athletes->through(fn ($athlete) => [...$athlete->only(['id', 'federation_id', 'first_name', 'last_name', 'discipline', 'category', 'status']), 'federation' => $athlete->federation, ...$scores[$athlete->id]]);

        return Inertia::render('Athletes/Index', [
            'athletes' => $athletes,
            'athleteCounts' => $counts,
            'federations' => FederationAccess::constrain(Federation::query(), request()->user(), 'id')->orderBy('name')->get(['id', 'name', 'acronym']),
            'canFilterFederation' => $request->user()->can('federations.access-all'),
            'filters' => $filters,
        ]);
    }

    private function athleteCounts(Builder $query): array
    {
        $counts = ['total' => 0, 'active' => 0, 'inactive' => 0, 'elite' => 0];
        // Elite is calculated, so process all matches in bounded batches, not just the page.
        $query->select(['id', 'status', 'age', 'birth_date'])->chunkById(500, function ($athletes) use (&$counts) {
            $scores = app(AthletePoints::class)->forAthletes($athletes);
            foreach ($athletes as $athlete) {
                $counts['total']++;
                $counts[$athlete->status]++;
                $counts['elite'] += (int) $scores[$athlete->id]['is_elite'];
            }
        });

        return $counts;
    }

    public function show(Federation $federation, Athlete $athlete): Response
    {
        return Inertia::render('Athletes/Show', $this->profile($federation, $athlete));
    }

    public function pdf(Federation $federation, Athlete $athlete)
    {
        $data = $this->profile($federation, $athlete);
        $options = new Options;
        $options->set('isRemoteEnabled', false);
        $options->set('isPhpEnabled', false);
        $options->set('isJavascriptEnabled', false);
        $options->set('defaultFont', 'DejaVu Sans');
        $options->set('defaultMediaType', 'print');
        $pdf = new Dompdf($options);
        $pdf->loadHtml(view('athletes.record', [...$data,
            'brandImages' => app(ReportBranding::class)->images($federation),
            'report' => app(AthletePdfReport::class)->build($data),
        ])->render(), 'UTF-8');
        $pdf->setPaper('A4');
        $pdf->render();

        return response($pdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="atleta-'.$athlete->id.'-'.Str::slug($athlete->first_name.' '.$athlete->last_name).'.pdf"',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    private function profile(Federation $federation, Athlete $athlete): array
    {
        $canUpdate = request()->user()->can('athletes.update');

        return [
            'federation' => $federation->only(['id', 'name', 'acronym']),
            'athlete' => Arr::only($athlete->attributesToArray(), [
                'id', 'first_name', 'last_name', 'discipline', 'category', 'status',
                'age', 'birth_date', 'sex', 'department', 'from_school_sport', 'academy', 'has_passport', 'category_id', 'is_high_performance',
            ]),
            'history' => $athlete->performances()->orderByDesc('year')->orderByDesc('id')->get(['id', 'federation_id', 'year', 'scope', 'national_ranking', 'international_ranking', 'achievements', 'results', 'gold_medals', 'silver_medals', 'bronze_medals', 'category_id']),
            'eventResults' => app(CompetitionRecords::class)->resultsFor($athlete),
            'memberships' => $athlete->memberships()->with(['team.category', 'team.modality'])->get(),
            'seasons' => $athlete->seasons()->with('category')->orderByDesc('year')->get(),
            'canViewEvents' => request()->user()->can('competitions.view'),
            'canUpdate' => $canUpdate,
            'canViewFederation' => request()->user()->can('federations.view'),
            'identification' => $canUpdate ? [
                'identification_type' => $athlete->identification_type,
                'type_label' => SportsDocument::IDENTIFICATION_TYPES[$athlete->identification_type] ?? 'Sin registrar',
                'document_types' => SportsDocument::ATHLETE_TYPES,
                'identity_number' => $athlete->identification_type === 'identity' ? $athlete->identity_number : null,
                'documents' => app(SportsDocuments::class)->payload($athlete->load('documents')),
            ] : null,
        ];
    }

    public function create(Federation $federation): Response
    {
        return Inertia::render('Athletes/Create', [
            'departments' => NicaraguaDepartment::options(),
            'categories' => SportsCategory::options($federation),
            'documentTypes' => SportsDocument::ATHLETE_TYPES,
            'identificationTypes' => SportsDocument::IDENTIFICATION_TYPES,
            'federation' => $federation->only(['id', 'name', 'acronym']),
        ]);
    }

    public function store(
        AthleteRequest $request,
        Federation $federation,
    ): RedirectResponse {
        $data = app(AthleteHistory::class)->categoryData($request->validated(), $federation->id);
        app(SportsDocuments::class)->save(function () use ($request, $federation, $data) {
            $athlete = $federation->athletes()->create(Arr::except($data, ['report', 'documents']));
            app(AthleteHistory::class)->current($athlete, $request->user()->id);
            $this->savePerformance($athlete, $data['report'] ?? [], $request->user()->id);

            return $athlete;
        }, $request->file('documents', []), $request->user()->id);

        return redirect()
            ->route('federations.show', $federation)
            ->with('status', 'athlete-created');
    }

    public function update(
        AthleteRequest $request,
        Federation $federation,
        Athlete $athlete,
    ): RedirectResponse {
        $data = app(AthleteHistory::class)->categoryData($request->validated(), $federation->id);
        app(SportsDocuments::class)->save(function () use ($request, $athlete, $data) {
            $athlete->update(Arr::except($data, ['report', 'documents']));
            app(AthleteHistory::class)->current($athlete, $request->user()->id);
            $this->savePerformance($athlete, $data['report'] ?? [], $request->user()->id);

            return $athlete;
        }, $request->file('documents', []), $request->user()->id);

        return redirect()
            ->route('federations.show', $federation)
            ->with('status', 'athlete-updated');
    }

    public function edit(Federation $federation, Athlete $athlete): Response
    {
        $athlete->load(['documents', 'performances' => fn ($query) => $query->orderByDesc('year')->orderByDesc('id')]);

        return Inertia::render('Athletes/Edit', [
            'departments' => NicaraguaDepartment::options(),
            'categories' => SportsCategory::options($federation),
            'documentTypes' => SportsDocument::ATHLETE_TYPES,
            'identificationTypes' => SportsDocument::IDENTIFICATION_TYPES,
            'federation' => $federation->only(['id', 'name', 'acronym']),
            'transferFederations' => request()->user()->can('federations.access-all')
                ? Federation::whereKeyNot($federation->id)->orderBy('name')->get(['id', 'name', 'acronym']) : [],
            'athlete' => Arr::only($athlete->attributesToArray(), [
                'id',
                'first_name',
                'last_name',
                'discipline',
                'category',
                'status', 'age', 'birth_date', 'sex', 'department', 'identity_number', 'category_id', 'is_high_performance',
                'from_school_sport', 'academy', 'has_passport', 'identification_type',
            ]) + [
                'registered_age' => $athlete->getRawOriginal('age'),
                'documents' => app(SportsDocuments::class)->payload($athlete),
                'report' => $athlete->performances->first(),
                'history' => $athlete->performances,
                'seasons' => $athlete->seasons()->with('category')->orderByDesc('year')->get(),
            ],
        ]);
    }

    public function transfer(AthleteTransferRequest $request, Federation $federation, Athlete $athlete): RedirectResponse
    {
        $data = $request->validated();
        $athlete = app(AthleteTransfer::class)->transfer($athlete->id, $federation->id, (int) $data['destination_federation_id'], $request->user()->id, $data['notes'] ?? null);

        return to_route('federations.athletes.show', [$athlete->federation_id, $athlete])->with('status', 'athlete-transferred');
    }

    private function savePerformance(Athlete $athlete, array $report, int $userId): void
    {
        if (filled($report['year'] ?? null)) {
            $athlete->performances()->updateOrCreate(['year' => $report['year']], [...app(AthleteHistory::class)->performanceData($athlete, $report), 'recorded_by' => $userId]);
        }
    }
}
