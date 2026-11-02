<?php

namespace App\Support;

use App\Models\Competition;
use App\Models\CompetitionResult;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class CompetitionWorksheetRead
{
    public function response(Request $request, Competition $competition, Builder $entries)
    {
        $page = (clone $entries)->leftJoin('competition_results', 'competition_results.competition_entry_id', '=', 'competition_entries.id')
            ->select('competition_entries.*', 'competition_results.id as worksheet_result_id')->withExists('results')
            ->orderBy('competition_entries.id')->orderBy('competition_results.id')->paginate(12);
        $results = CompetitionResult::whereIn('id', $page->pluck('worksheet_result_id')->filter())->get()->keyBy('id');
        $payload = fn ($entry) => [
            'id' => $entry->id, 'trial_id' => $entry->competition_trial_id, 'name' => $entry->trial->name,
            'category' => $entry->trial->category?->name, 'modality' => $entry->trial->modality?->name,
            'participation_kind' => $entry->trial->participation_kind, 'has_results' => (bool) $entry->results_exists,
            'entry_name' => $entry->name,
            'members' => $entry->members->map(fn ($member) => ['id' => $member->competition_participant_id, 'name' => $member->name])->values(),
        ];

        return response()->json([
            ...$page->through(function ($entry) use ($payload, $results, $request) {
                $canDelete = $request->user()->can('competitions.update');

                return ['key' => $entry->worksheet_result_id ? 'result_'.$entry->worksheet_result_id : 'entry_'.$entry->id,
                    'entry' => $payload($entry), 'result' => $results->get($entry->worksheet_result_id),
                    'can_delete_result' => $canDelete,
                    'delete_block_reason' => $canDelete ? null : 'No tienes permiso para actualizar esta competencia.',
                ];
            })->toArray(),
            'entries' => $entries->orderBy('id')->get()->map($payload),
        ]);
    }
}
