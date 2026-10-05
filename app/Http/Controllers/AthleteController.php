<?php

namespace App\Http\Controllers;

use App\Enums\NicaraguaDepartment;
use App\Http\Requests\AthleteRequest;
use App\Models\Athlete;
use App\Models\Federation;
use App\Models\SportsDocument;
use App\Services\SportsDocuments;
use App\Support\FederationAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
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
        ]);
        $search = trim((string) ($filters['search'] ?? ''));
        $query = FederationAccess::constrain(Athlete::query(), $request->user())->with('federation:id,name,acronym')
            ->when($filters['federation_id'] ?? null, fn ($q, $id) => $q->where('federation_id', $id))
            ->when($filters['status'] ?? null, fn ($q, $status) => $q->where('status', $status));
        foreach (preg_split('/\s+/', $search, -1, PREG_SPLIT_NO_EMPTY) ?: [] as $term) {
            $pattern = '%'.mb_strtolower($term).'%';
            $query->where(fn ($q) => $q->whereRaw('LOWER(first_name) LIKE ?', [$pattern])
                ->orWhereRaw('LOWER(last_name) LIKE ?', [$pattern])
                ->orWhereRaw('LOWER(discipline) LIKE ?', [$pattern]));
        }

        return Inertia::render('Athletes/Index', [
            'athletes' => $query->orderBy('first_name')->orderBy('last_name')->orderBy('id')
                ->paginate(20, ['id', 'federation_id', 'first_name', 'last_name', 'discipline', 'category', 'status'])->withQueryString(),
            'federations' => FederationAccess::constrain(Federation::query(), $request->user(), 'id')->orderBy('name')->get(['id', 'name', 'acronym']),
            'filters' => ['search' => $search, 'federation_id' => $filters['federation_id'] ?? null, 'status' => $filters['status'] ?? null],
        ]);
    }

    public function show(Federation $federation, Athlete $athlete): Response
    {
        $canUpdate = request()->user()->can('athletes.update');

        return Inertia::render('Athletes/Show', [
            'federation' => $federation->only(['id', 'name', 'acronym']),
            'athlete' => $athlete->only([
                'id', 'first_name', 'last_name', 'discipline', 'category', 'status',
                'age', 'department', 'from_school_sport', 'academy', 'has_passport',
            ]),
            'history' => $athlete->performances()->orderByDesc('year')->orderByDesc('id')->get(['id', 'year', 'national_ranking', 'international_ranking', 'achievements']),
            'canUpdate' => $canUpdate,
            'canViewFederation' => request()->user()->can('federations.view'),
            'identification' => $canUpdate ? [
                'identity_number' => $athlete->identity_number,
                'documents' => app(SportsDocuments::class)->payload($athlete->load('documents')),
            ] : null,
        ]);
    }

    public function create(Federation $federation): Response
    {
        return Inertia::render('Athletes/Create', [
            'departments' => NicaraguaDepartment::options(),
            'documentTypes' => SportsDocument::ATHLETE_TYPES,
            'federation' => $federation->only(['id', 'name', 'acronym']),
        ]);
    }

    public function store(
        AthleteRequest $request,
        Federation $federation,
    ): RedirectResponse {
        $data = $request->validated();
        app(SportsDocuments::class)->save(function () use ($request, $federation, $data) {
            $athlete = $federation->athletes()->create(Arr::except($data, ['report', 'documents']));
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
        $data = $request->validated();
        app(SportsDocuments::class)->save(function () use ($request, $athlete, $data) {
            $athlete->update(Arr::except($data, ['report', 'documents']));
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
            'documentTypes' => SportsDocument::ATHLETE_TYPES,
            'federation' => $federation->only(['id', 'name', 'acronym']),
            'athlete' => $athlete->only([
                'id',
                'first_name',
                'last_name',
                'discipline',
                'category',
                'status', 'age', 'department', 'identity_number',
                'from_school_sport', 'academy', 'has_passport',
            ]) + [
                'documents' => app(SportsDocuments::class)->payload($athlete),
                'report' => $athlete->performances->first(),
                'history' => $athlete->performances,
            ],
        ]);
    }

    private function savePerformance(Athlete $athlete, array $report, int $userId): void
    {
        if (filled($report['year'] ?? null)) {
            $athlete->performances()->updateOrCreate(['year' => $report['year']], [...$report, 'recorded_by' => $userId]);
        }
    }
}
