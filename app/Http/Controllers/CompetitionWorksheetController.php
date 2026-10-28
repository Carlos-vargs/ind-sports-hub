<?php

namespace App\Http\Controllers;

use App\Models\AthletePerformance;
use App\Models\Competition;
use App\Models\CompetitionEntry;
use App\Models\CompetitionParticipant;
use App\Models\CompetitionResult;
use App\Services\CompetitionWorksheet;
use App\Support\CompetitionResultRules;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CompetitionWorksheetController extends Controller
{
    public function index(Request $request, Competition $competition, CompetitionParticipant $participant)
    {
        abort_unless($participant->competition_id === $competition->id && $participant->athlete_id, 404);
        $request->validate(['page' => ['nullable', 'integer', 'min:1']]);
        $entries = CompetitionEntry::whereHas('trial', fn ($q) => $q->where('competition_id', $competition->id))
            ->whereHas('members', fn ($q) => $q->where('competition_participant_id', $participant->id))
            ->with(['trial.category:id,name', 'trial.modality:id,name', 'members.participant'])->withExists('results');
        $page = (clone $entries)->leftJoin('competition_results', 'competition_results.competition_entry_id', '=', 'competition_entries.id')
            ->select('competition_entries.*', 'competition_results.id as worksheet_result_id')->withExists('results')
            ->orderBy('competition_entries.id')->orderBy('competition_results.id')->paginate(12);
        $results = CompetitionResult::whereIn('id', $page->pluck('worksheet_result_id')->filter())->get()->keyBy('id');
        $history = AthletePerformance::where('federation_id', $competition->federation_id)->whereIn('competition_result_id', $results->keys())->with('athlete:id,first_name,last_name')->get()->groupBy('competition_result_id');
        $payload = fn ($entry) => [
            'id' => $entry->id, 'trial_id' => $entry->competition_trial_id, 'name' => $entry->trial->name,
            'category' => $entry->trial->category?->name, 'modality' => $entry->trial->modality?->name,
            'participation_kind' => $entry->trial->participation_kind, 'has_results' => (bool) $entry->results_exists,
            'entry_name' => $entry->name,
            'members' => $entry->members->map(fn ($member) => ['id' => $member->competition_participant_id, 'name' => $member->name])->values(),
        ];

        return response()->json([
            ...$page->through(function ($entry) use ($payload, $results, $history, $request) {
                $linked = $history->get($entry->worksheet_result_id, collect());
                $canDelete = $request->user()->can('competitions.update') && ($linked->isEmpty() || $request->user()->can('athletes.update'));

                return ['key' => $entry->worksheet_result_id ? 'result_'.$entry->worksheet_result_id : 'entry_'.$entry->id,
                    'entry' => $payload($entry), 'result' => $results->get($entry->worksheet_result_id),
                    'linked_history' => $linked->map(fn ($record) => ['id' => $record->id, 'athlete_name' => trim($record->athlete->first_name.' '.$record->athlete->last_name), 'year' => $record->year])->values(),
                    'can_delete_result' => $canDelete,
                    'delete_block_reason' => $canDelete ? null : ($request->user()->can('competitions.update') ? 'Necesitas permiso para actualizar atletas y eliminar las declaraciones históricas vinculadas.' : 'No tienes permiso para actualizar esta competencia.'),
                ];
            })->toArray(),
            'entries' => $entries->orderBy('id')->get()->map($payload),
        ]);
    }

    public function update(Request $request, Competition $competition, CompetitionParticipant $participant, CompetitionWorksheet $worksheet)
    {
        abort_unless($participant->competition_id === $competition->id && $participant->athlete_id, 404);
        $trialRule = Rule::exists('competition_trials', 'id')->where('competition_id', $competition->id)->where('participation_kind', 'individual');
        $data = $request->validate([
            'request_key' => ['required', 'uuid'],
            'add_trial_ids' => ['present', 'array', 'max:100'], 'add_trial_ids.*' => ['required', 'integer', 'distinct', $trialRule],
            'remove_trial_ids' => ['present', 'array', 'max:100'], 'remove_trial_ids.*' => ['required', 'integer', 'distinct', $trialRule],
            'delete_result_ids' => ['sometimes', 'array', 'max:500'],
            'delete_result_ids.*' => ['required', 'integer', 'distinct'],
            'rows' => ['present', 'array', 'max:500'],
            'rows.*' => ['required', 'array'],
            'rows.*.id' => ['nullable', 'integer', 'distinct'],
            'rows.*.entry_id' => ['nullable', 'integer'],
            'rows.*.trial_id' => ['required', 'integer', Rule::exists('competition_trials', 'id')->where('competition_id', $competition->id)],
            ...collect(CompetitionResultRules::fields())->mapWithKeys(fn ($rules, $field) => ['rows.*.'.$field => $field === 'unit' ? ['nullable', 'required_with:rows.*.mark', 'string', 'max:30'] : $rules])->all(),
        ], [], [
            ...CompetitionResultRules::attributes('rows.*.'),
            'request_key' => 'solicitud de guardado',
            'delete_result_ids' => 'resultados a eliminar', 'delete_result_ids.*' => 'resultado a eliminar',
            'rows' => 'resultados', 'rows.*' => 'resultado',
            'rows.*.id' => 'resultado', 'rows.*.entry_id' => 'participación', 'rows.*.trial_id' => 'prueba',
            'add_trial_ids' => 'pruebas a inscribir', 'add_trial_ids.*' => 'prueba a inscribir',
            'remove_trial_ids' => 'pruebas a quitar', 'remove_trial_ids.*' => 'prueba a quitar',
        ]);
        $worksheet->save($competition, $participant, $request->user()->id, $data);

        return back()->with('status', 'participant-worksheet-saved');
    }
}
