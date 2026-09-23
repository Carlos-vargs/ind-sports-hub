<?php

namespace App\Http\Controllers;

use App\Http\Requests\AthleteRequest;
use App\Models\Athlete;
use App\Models\Federation;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AthleteController extends Controller
{
    public function create(Federation $federation): Response
    {
        return Inertia::render('Athletes/Create', [
            'federation' => $federation->only(['id', 'name', 'acronym']),
        ]);
    }

    public function store(
        AthleteRequest $request,
        Federation $federation,
    ): RedirectResponse {
        $federation->athletes()->create($request->validated());

        return redirect()
            ->route('federations.show', $federation)
            ->with('status', 'athlete-created');
    }

    public function update(
        AthleteRequest $request,
        Federation $federation,
        Athlete $athlete,
    ): RedirectResponse {
        $athlete->update($request->validated());

        return redirect()
            ->route('federations.show', $federation)
            ->with('status', 'athlete-updated');
    }

    public function edit(Federation $federation, Athlete $athlete): Response
    {
        return Inertia::render('Athletes/Edit', [
            'federation' => $federation->only(['id', 'name', 'acronym']),
            'athlete' => $athlete->only([
                'id',
                'first_name',
                'last_name',
                'discipline',
                'category',
                'status',
            ]),
        ]);
    }
}
