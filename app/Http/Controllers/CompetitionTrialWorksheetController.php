<?php

namespace App\Http\Controllers;

use App\Models\Competition;
use App\Models\CompetitionEntry;
use App\Models\CompetitionTrial;
use App\Services\CompetitionWorksheet;
use App\Support\CompetitionResultRules;
use App\Support\CompetitionWorksheetRead;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CompetitionTrialWorksheetController extends Controller
{
    public function index(Request $request, Competition $competition, CompetitionTrial $trial, CompetitionWorksheetRead $read)
    {
        abort_unless($trial->competition_id === $competition->id, 404);
        $filters = $request->validate(['page' => ['nullable', 'integer', 'min:1'], 'q' => ['nullable', 'string', 'max:255']]);
        $entries = CompetitionEntry::where('competition_trial_id', $trial->id)
            ->when($filters['q'] ?? null, fn ($q, $text) => $q->whereRaw('LOWER(name) LIKE ?', ['%'.mb_strtolower($text).'%']))
            ->with(['trial.category:id,name', 'trial.modality:id,name', 'members.participant'])->withExists('results');

        return $read->response($request, $competition, $entries);
    }

    public function update(Request $request, Competition $competition, CompetitionTrial $trial, CompetitionWorksheet $worksheet)
    {
        abort_unless($trial->competition_id === $competition->id, 404);
        $data = $request->validate([
            'request_key' => ['required', 'uuid'],
            'delete_result_ids' => ['sometimes', 'array', 'max:500'],
            'delete_result_ids.*' => ['required', 'integer', 'distinct'],
            'rows' => ['present', 'array', 'max:500'], 'rows.*' => ['required', 'array'],
            'rows.*.id' => ['nullable', 'integer', 'distinct'],
            'rows.*.entry_id' => ['required', 'integer', Rule::exists('competition_entries', 'id')->where('competition_trial_id', $trial->id)],
            'rows.*.trial_id' => ['required', 'integer', Rule::in([$trial->id])],
            ...collect(CompetitionResultRules::fields())->mapWithKeys(fn ($rules, $field) => ['rows.*.'.$field => $field === 'unit' ? ['nullable', 'required_with:rows.*.mark', 'string', 'max:30'] : $rules])->all(),
        ], [], [
            ...CompetitionResultRules::attributes('rows.*.'),
            'request_key' => 'solicitud de guardado', 'rows' => 'resultados', 'rows.*' => 'resultado',
            'rows.*.id' => 'resultado', 'rows.*.entry_id' => 'inscripción', 'rows.*.trial_id' => 'prueba',
            'delete_result_ids' => 'resultados a eliminar', 'delete_result_ids.*' => 'resultado a eliminar',
        ]);
        $worksheet->save($competition, $trial, $request->user()->id, $data);

        return back()->with('status', 'trial-worksheet-saved');
    }
}
