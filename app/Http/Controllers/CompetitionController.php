<?php

namespace App\Http\Controllers;

use App\Http\Requests\CompetitionRequest;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\SportsDocument;
use App\Services\SportsDocuments;
use App\Support\FederationAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Inertia\Inertia;
use Inertia\Response;

class CompetitionController extends Controller
{
    public function index(Request $request): Response
    {
        $currentYear = now()->year;
        $filters = $request->validate([
            'year' => ['nullable', 'integer', 'between:1900,'.$currentYear],
            'month' => ['nullable', 'integer', 'between:1,12'],
            'federation_id' => ['nullable', 'integer', 'exists:federations,id'],
        ]);
        $year = (int) ($filters['year'] ?? $currentYear);
        $month = isset($filters['month']) ? (int) $filters['month'] : null;
        $query = FederationAccess::constrain(Competition::query(), $request->user())->with('federation:id,name,acronym')
            ->whereBetween('scheduled_on', [sprintf('%04d-01-01', $year), sprintf('%04d-12-31', $year)])
            ->when($month, fn ($q) => $q->whereMonth('scheduled_on', $month))
            ->when($filters['federation_id'] ?? null, fn ($q, $id) => $q->where('federation_id', $id));

        return Inertia::render('Competitions/Index', [
            'competitions' => $query->orderBy('scheduled_on')->orderBy('id')->paginate(20)->withQueryString(),
            'currentYear' => $currentYear,
            'filters' => ['year' => $year, 'month' => $month, 'federation_id' => $filters['federation_id'] ?? null],
            'federations' => FederationAccess::constrain(Federation::query(), request()->user(), 'id')->orderBy('name')->get(['id', 'name', 'acronym']),
            'types' => Competition::TYPES,
            'canCreate' => $request->user()->can('competitions.create'),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Competitions/Form', $this->formProps());
    }

    public function store(CompetitionRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $competition = app(SportsDocuments::class)->save(
            fn () => Competition::create([...Arr::except($data, ['documents']), 'recorded_by' => $request->user()->id]),
            $request->file('documents', []), $request->user()->id,
        );

        return to_route('competitions.show', $competition)->with('status', 'competition-created');
    }

    public function show(Request $request, Competition $competition): Response
    {
        $competition->load('federation:id,name,acronym');
        $canUpdate = $request->user()->can('competitions.update');
        $canViewDocuments = $canUpdate || $request->user()->can('competitions.documents.view');

        return Inertia::render('Competitions/Show', [
            'competition' => [...$competition->withoutRelations()->toArray(), 'federation' => $competition->federation->only(['id', 'name', 'acronym'])],
            'types' => Competition::TYPES,
            'documents' => $canViewDocuments ? app(SportsDocuments::class)->payload($competition->load('documents')) : [],
            'documentTypes' => SportsDocument::COMPETITION_TYPES,
            'canUpdate' => $canUpdate,
            'canViewDocuments' => $canViewDocuments,
        ]);
    }

    public function edit(Competition $competition): Response
    {
        return Inertia::render('Competitions/Form', [
            ...$this->formProps(),
            'competition' => $competition->withoutRelations()->toArray(),
            'documents' => app(SportsDocuments::class)->payload($competition->load('documents')),
        ]);
    }

    public function update(CompetitionRequest $request, Competition $competition): RedirectResponse
    {
        $data = $request->validated();
        app(SportsDocuments::class)->save(function () use ($data, $request, $competition) {
            $competition->update([...Arr::except($data, ['documents']), 'recorded_by' => $request->user()->id]);

            return $competition;
        }, $request->file('documents', []), $request->user()->id);

        return to_route('competitions.show', $competition)->with('status', 'competition-updated');
    }

    private function formProps(): array
    {
        return [
            'federations' => FederationAccess::constrain(Federation::query(), request()->user(), 'id')->orderBy('name')->get(['id', 'name', 'acronym']),
            'types' => Competition::TYPES,
            'documentTypes' => SportsDocument::COMPETITION_TYPES,
        ];
    }
}
