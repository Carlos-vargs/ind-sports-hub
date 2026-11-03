<?php

namespace App\Services;

use App\Models\AthletePerformance;
use App\Models\CompetitionResult;
use App\Support\InstitutionalDate;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

class AthletePoints
{
    public const VALUES = ['municipal' => [10, 6, 4], 'departmental' => [15, 10, 6], 'regional' => [20, 15, 10], 'national' => [40, 30, 20], 'international' => [80, 60, 40]];

    /** Calculate only the requested page, using bounded queries rather than per-athlete reads. */
    public function forAthletes(Collection $athletes, ?Carbon $date = null): array
    {
        if ($athletes->isEmpty()) {
            return [];
        }
        $date = Carbon::parse(($date ?? InstitutionalDate::today())->toDateString(), 'UTC');
        $ids = $athletes->pluck('id')->all();
        $totals = array_fill_keys($ids, 0);
        $qualifying = array_fill_keys($ids, false);
        $historical = AthletePerformance::whereIn('athlete_id', $ids)
            ->whereBetween('year', [$date->year - 4, $date->year])->whereIn('scope', array_keys(self::VALUES))
            ->get(['athlete_id', 'year', 'scope', 'gold_medals', 'silver_medals', 'bronze_medals']);
        foreach ($historical as $record) {
            $base = 0;
            foreach (['gold_medals', 'silver_medals', 'bronze_medals'] as $position => $field) {
                $base += (int) ($record->$field ?? 0) * self::VALUES[$record->scope][$position];
            }
            $totals[$record->athlete_id] += $base * $this->yearFactor($record->year, $date->year);
            if ($base > 0 && $record->year >= $date->year - 1 && in_array($record->scope, ['national', 'international'])) {
                $qualifying[$record->athlete_id] = true;
            }
        }
        $results = CompetitionResult::where('is_final', true)
            ->whereHas('entry.members.participant', fn ($q) => $q->whereIn('athlete_id', $ids))
            ->whereHas('entry.trial.competition', fn ($q) => $q->where('is_simulated', false)->where('status', 'completed')->where('activity_kind', 'competition')
                ->where('date_precision', 'exact')->whereDate('ends_on', '<=', $date)->whereDate('ends_on', '>=', ($date->year - 4).'-01-01')->whereIn('scope', array_keys(self::VALUES)))
            ->with(['entry.trial.competition', 'entry.members.participant'])->get();
        $best = [];
        foreach ($results as $result) {
            $event = $result->entry->trial->competition;
            $medal = ['gold' => 1, 'silver' => 2, 'bronze' => 3][$result->medal ?? ''] ?? null;
            if ($medal && $result->position && $medal !== $result->position) {
                continue;
            }
            $position = $medal ?? $result->position;
            if (! $position || $position < 1 || $position > 3) {
                continue;
            }
            $base = self::VALUES[$event->scope][$position - 1];
            foreach ($result->entry->members as $member) {
                $participant = $member->participant;
                $id = $participant?->athlete_id;
                if (! isset($totals[$id]) || $participant->status !== 'participated' || ($result->recognized_participant_id && $result->recognized_participant_id !== $participant->id)) {
                    continue;
                }
                $key = $id.':'.$event->id;
                $best[$key] = ['athlete_id' => $id, 'points' => max($base, $best[$key]['points'] ?? 0), 'year' => $event->ends_on->year];
                if ($event->ends_on->year >= $date->year - 1 && in_array($event->scope, ['national', 'international'])) {
                    $qualifying[$id] = true;
                }
            }
        }
        foreach ($best as $source) {
            $totals[$source['athlete_id']] += $source['points'] * $this->yearFactor($source['year'], $date->year);
        }
        $scores = [];
        foreach ($athletes as $athlete) {
            $age = $athlete->birth_date ? (int) $athlete->birth_date->diffInYears($date) : $athlete->getRawOriginal('age');
            $known = $age !== null && $age >= 0;
            $factor = ! $known || $age < 30 ? 100 : ($age < 40 ? 95 : ($age < 50 ? 90 : 85));
            // Two integer percentages; truncate once, after both weightings.
            $points = intdiv($totals[$athlete->id] * $factor, 10000);
            $scores[$athlete->id] = ['score_points' => $points, 'is_elite' => $known && $points >= 100 && $qualifying[$athlete->id], 'score_age_known' => $known];
        }

        return $scores;
    }

    private function yearFactor(int $year, int $current): int
    {
        return max(0, 100 - ($current - $year) * 20);
    }
}
