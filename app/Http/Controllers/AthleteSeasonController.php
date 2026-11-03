<?php

namespace App\Http\Controllers;

use App\Http\Requests\AthleteSeasonRequest;
use App\Models\Athlete;
use App\Models\Federation;
use App\Support\InstitutionalDate;
use Illuminate\Support\Facades\DB;

class AthleteSeasonController extends Controller
{
    public function store(AthleteSeasonRequest $request, Federation $federation, Athlete $athlete)
    {
        DB::transaction(function () use ($request, $federation, $athlete) {
            $athlete->newQuery()->whereKey($athlete->id)->lockForUpdate()->firstOrFail();
            $data = $request->validated();
            $season = $athlete->seasons()->updateOrCreate([
                'federation_id' => $federation->id, 'year' => $data['year'],
            ], [...$data, 'recorded_by' => $request->user()->id]);
            if ((int) $data['year'] === InstitutionalDate::today()->year) {
                $athlete->update([
                    'category_id' => $season->category_id, 'category' => $season->category?->name,
                    'discipline' => $season->category?->discipline ?? $athlete->discipline,
                    'status' => $season->status ?? $athlete->status,
                    'is_high_performance' => $season->is_high_performance,
                ]);
            }
        });

        return back()->with('status', 'athlete-season-saved');
    }
}
