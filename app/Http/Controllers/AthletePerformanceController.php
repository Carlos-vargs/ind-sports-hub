<?php

namespace App\Http\Controllers;

use App\Http\Requests\AthletePerformanceRequest;
use App\Models\Athlete;
use App\Models\AthletePerformance;
use App\Models\Federation;
use App\Services\AthleteHistory;
use Illuminate\Http\RedirectResponse;

class AthletePerformanceController extends Controller
{
    public function store(AthletePerformanceRequest $request, Federation $federation, Athlete $athlete): RedirectResponse
    {
        $athlete->performances()->create([...app(AthleteHistory::class)->performanceData($athlete, $request->validated()), 'recorded_by' => $request->user()->id]);

        return to_route('federations.athletes.edit', [$federation, $athlete])->with('status', 'athlete-achievement-created');
    }

    public function update(AthletePerformanceRequest $request, Federation $federation, Athlete $athlete, AthletePerformance $performance): RedirectResponse
    {
        abort_unless($performance->federation_id === null || $performance->federation_id === $federation->id, 403);
        $performance->update([...app(AthleteHistory::class)->performanceData($athlete, $request->validated()), 'recorded_by' => $request->user()->id]);

        return to_route('federations.athletes.edit', [$federation, $athlete])->with('status', 'athlete-achievement-updated');
    }
}
