<?php

namespace App\Services;

use App\Models\Athlete;
use App\Models\AthletePerformance;
use App\Models\AthleteSeason;
use App\Models\BudgetAllocation;
use App\Models\Federation;

class FederationAnnualReport
{
    public function build(Federation $federation, int $year): array
    {
        $seasons = AthleteSeason::where('federation_id', $federation->id)->with(['athlete:id,first_name,last_name', 'category'])
            ->where(function ($query) use ($year) {
                $query->where('year', $year);
                if ($year >= now()->year) {
                    $query->orWhere(fn ($q) => $q->where('year', '<', $year)->where('source', 'operational'));
                }
            })->orderByDesc('year')->orderByDesc('id')->get()->unique('athlete_id')->values();
        // Preexisting operational seed records may lack a snapshot; only current data
        // can use this fallback, never a previous year or a historical-only athlete.
        if ($year === now()->year) {
            foreach ($federation->athletes()->whereNull('historical_key')->whereNotIn('id', $seasons->pluck('athlete_id'))->get() as $athlete) {
                $season = new AthleteSeason(['athlete_id' => $athlete->id, 'federation_id' => $federation->id,
                    'year' => $year, 'status' => $athlete->status, 'category_id' => $athlete->category_id,
                    'is_high_performance' => $athlete->is_high_performance]);
                $season->setRelation('athlete', $athlete);
                $seasons->push($season);
            }
        }
        $performances = AthletePerformance::where('federation_id', $federation->id)->where('year', $year)
            ->with(['athlete:id,first_name,last_name', 'category:id,name,discipline'])->orderBy('id')->get();
        $medals = [];
        foreach (['gold_medals', 'silver_medals', 'bronze_medals'] as $field) {
            $medals[$field] = $performances->whereNotNull($field)->sum($field);
        }
        $athletesWithAchievements = $performances->whereNotNull('achievements')->pluck('athlete_id')->unique();
        $legacy = $federation->reports()->where('year', $year)->first();

        return [
            'year' => $year, 'reported_athletes_count' => $seasons->count(),
            'active_athletes_count' => $seasons->where('status', 'active')->count(),
            'inactive_athletes_count' => $seasons->where('status', 'inactive')->count(),
            'unknown_status_count' => $seasons->whereNull('status')->count(),
            'high_performance_athletes_count' => $seasons->where('is_high_performance', true)->count(),
            'high_performance_with_achievements_count' => $seasons->where('is_high_performance', true)->whereIn('athlete_id', $athletesWithAchievements)->count(),
            'unknown_high_performance_count' => $seasons->whereNull('is_high_performance')->count(),
            'categories' => $seasons->pluck('category')->filter()->unique('id')->values(),
            'medals' => [...$medals, 'total' => array_sum($medals),
                'records_with_unknown_medals' => $performances->filter(fn ($p) => $p->gold_medals === null || $p->silver_medals === null || $p->bronze_medals === null)->count()],
            'achievements' => $performances->filter(fn ($p) => filled($p->achievements) || filled($p->results))->map(fn ($p) => [
                'id' => $p->id, 'athlete_id' => $p->athlete_id,
                'athlete' => trim($p->athlete->first_name.' '.$p->athlete->last_name),
                'category' => $p->category?->name, 'achievements' => $p->achievements, 'results' => $p->results,
            ])->values(),
            'national_teams_count' => $legacy?->national_teams_count,
            'national_events_count' => $year < now()->year ? $legacy?->national_events_count
                : $federation->competitions()->whereYear('scheduled_on', $year)->whereJsonContains('types', 'national')->count(),
            'international_events_count' => $year < now()->year ? $legacy?->international_events_count : null,
            'national_ranking' => $legacy?->national_ranking, 'international_ranking' => $legacy?->international_ranking,
            'accepted_budget' => BudgetAllocation::acceptedTotal($federation->id, $year), 'currency' => 'NIO',
            'accepted_budget_usd' => BudgetAllocation::acceptedTotal($federation->id, $year, 'USD'),
            'has_history' => $seasons->isNotEmpty() || $performances->isNotEmpty(),
            'legacy' => $legacy?->only(['year', 'reported_athletes_count', 'high_performance_athletes_count', 'categories', 'achievements', 'medals', 'budget']),
        ];
    }
}
