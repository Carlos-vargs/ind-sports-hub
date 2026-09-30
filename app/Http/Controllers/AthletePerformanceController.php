<?php

namespace App\Http\Controllers;

use App\Http\Requests\AthletePerformanceRequest;
use App\Models\Athlete;
use App\Models\AthletePerformance;
use App\Models\Federation;
use Illuminate\Http\RedirectResponse;

class AthletePerformanceController extends Controller
{
    public function store(AthletePerformanceRequest $request, Federation $federation, Athlete $athlete): RedirectResponse
    {
        $athlete->performances()->create([...$request->validated(), 'recorded_by' => $request->user()->id]);

        return to_route('federations.athletes.edit', [$federation, $athlete])->with('status', 'athlete-achievement-created');
    }

    public function update(AthletePerformanceRequest $request, Federation $federation, Athlete $athlete, AthletePerformance $performance): RedirectResponse
    {
        $performance->update([...$request->validated(), 'recorded_by' => $request->user()->id]);

        return to_route('federations.athletes.edit', [$federation, $athlete])->with('status', 'athlete-achievement-updated');
    }
}
