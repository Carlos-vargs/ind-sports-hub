<?php

namespace App\Http\Controllers;

use App\Enums\NicaraguaDepartment;
use App\Http\Requests\AthleteRequest;
use App\Models\Athlete;
use App\Models\Federation;
use App\Models\SportsDocument;
use App\Services\SportsDocuments;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Arr;
use Inertia\Inertia;
use Inertia\Response;

class AthleteController extends Controller
{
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
