<?php

namespace App\Services;

use App\Models\Athlete;
use App\Models\Competition;
use App\Models\CompetitionResult;
use Illuminate\Database\Eloquent\Builder;

class CompetitionRecords
{
    public function audit(Competition $competition, ?int $actor, string $action, ?array $before, array $after, ?string $reason = null): void
    {
        $competition->changes()->create(['recorded_by' => $actor, 'action' => $action, 'before' => $before, 'after' => $after, 'reason' => $reason]);
    }

    public function expenseTotals(Competition $competition): array
    {
        $totals = [];
        foreach ($competition->expenses()->whereNull('voided_at')->selectRaw('kind, currency, SUM(amount) as amount')->groupBy('kind', 'currency')->orderByRaw('MIN(id)')->get() as $expense) {
            $totals[$expense->kind.'_'.$expense->currency] = EventExpenseFunding::cents($expense->amount);
        }

        return array_map(fn ($cents) => intdiv($cents, 100).'.'.str_pad((string) ($cents % 100), 2, '0', STR_PAD_LEFT), $totals);
    }

    public function resultQuery(int $federationId, ?int $year = null): Builder
    {
        return CompetitionResult::whereHas('entry.trial.competition', fn ($q) => $q->where('federation_id', $federationId)->when($year, fn ($q) => $q->where('calendar_year', $year)))
            ->with(['entry.trial.competition', 'entry.trial.category', 'entry.trial.modality', 'entry.members.participant', 'recognizedParticipant']);
    }

    public function resultsFor(Athlete $athlete)
    {
        return $this->resultQuery($athlete->federation_id)
            ->whereHas('entry.members.participant', fn ($q) => $q->where('athlete_id', $athlete->id))
            ->where(fn ($q) => $q->whereNull('recognized_participant_id')->orWhereHas('recognizedParticipant', fn ($q) => $q->where('athlete_id', $athlete->id)))
            ->orderByDesc('id')->get()->map(fn ($result) => $this->resultPayload($result));
    }

    public function resultPayload(CompetitionResult $result): array
    {
        $trial = $result->entry->trial;
        $competition = $trial->competition;

        return [...$result->only('id', 'phase', 'attempt', 'position', 'mark', 'unit', 'score', 'opponent_score', 'opponent', 'opponent_representation', 'outcome', 'is_final', 'medal', 'notes'),
            'competition_id' => $competition->id, 'event' => $competition->title, 'year' => $competition->calendar_year,
            'trial' => $trial->name, 'category' => $trial->category?->name, 'modality' => $trial->modality?->name,
            'participation_kind' => $trial->participation_kind, 'entry' => $result->entry->name,
            'recognized' => $result->recognizedParticipant?->name,
            'members' => $result->entry->members->map(fn ($member) => ['name' => $member->name, 'athlete_id' => $member->participant->athlete_id])->values(),
        ];
    }
}
