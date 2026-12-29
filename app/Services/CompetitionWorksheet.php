<?php

namespace App\Services;

use App\Models\Competition;
use App\Models\CompetitionEntry;
use App\Models\CompetitionParticipant;
use App\Models\CompetitionResult;
use App\Models\CompetitionTrial;
use App\Support\CompetitionResultRules;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class CompetitionWorksheet
{
    public function save(Competition $competition, CompetitionParticipant|CompetitionTrial $subject, int $actor, array $data): void
    {
        $participant = $subject instanceof CompetitionParticipant ? $subject : null;
        $trial = $subject instanceof CompetitionTrial ? $subject : null;
        $data += ['add_trial_ids' => [], 'remove_trial_ids' => []];
        if ($trial && ($data['add_trial_ids'] || $data['remove_trial_ids'])) {
            throw ValidationException::withMessages(['rows' => 'Gestiona las inscripciones desde el formulario correspondiente.']);
        }
        if (array_intersect($data['add_trial_ids'], $data['remove_trial_ids'])) {
            throw ValidationException::withMessages(['add_trial_ids' => 'Una prueba no puede agregarse y quitarse en el mismo envío.']);
        }
        foreach (array_keys($data['rows']) as $key) {
            if (! preg_match('/^[a-zA-Z0-9_-]{1,80}$/', (string) $key)) {
                throw ValidationException::withMessages(['rows' => 'Identificador de fila inválido.']);
            }
        }
        DB::transaction(function () use ($competition, $participant, $trial, $actor, $data) {
            Competition::whereKey($competition->id)->lockForUpdate()->firstOrFail();
            $action = $trial ? 'trial-worksheet' : 'participant-worksheet';
            $scope = $trial ? ['trial', $trial->id, Arr::except($data, 'request_key')] : [$participant->id, Arr::except($data, 'request_key')];
            $fingerprint = hash('sha256', json_encode($scope));
            $previous = $competition->changes()->where('action', $action)->where('after->request_key', $data['request_key'])->first();
            if ($previous) {
                if (($previous->after['fingerprint'] ?? '') !== $fingerprint) {
                    throw ValidationException::withMessages(['request_key' => 'Esta solicitud ya fue utilizada con otros datos.']);
                }

                return;
            }
            $participant?->refresh();
            if ($participant?->status === 'withdrawn' && $data['add_trial_ids']) {
                throw ValidationException::withMessages(['add_trial_ids' => 'Reactiva al atleta retirado antes de inscribirlo.']);
            }
            $entries = CompetitionEntry::whereHas('trial', fn ($q) => $q->where('competition_id', $competition->id))
                ->when($participant, fn ($q) => $q->whereHas('members', fn ($q) => $q->where('competition_participant_id', $participant->id)))
                ->when($trial, fn ($q) => $q->where('competition_trial_id', $trial->id))
                ->with(['trial', 'members'])->withExists('results')->get()->keyBy('id');
            $before = ['entries' => $entries->toArray()];
            $deleteIds = $data['delete_result_ids'] ?? [];
            if (array_intersect($deleteIds, array_filter(array_column($data['rows'], 'id')))) {
                throw ValidationException::withMessages(['delete_result_ids' => 'Un resultado no puede editarse y eliminarse en el mismo envío.']);
            }
            $deletions = CompetitionResult::whereIn('id', $deleteIds)->whereIn('competition_entry_id', $entries->keys())->lockForUpdate()->get();
            if ($deletions->count() !== count($deleteIds)) {
                throw ValidationException::withMessages(['delete_result_ids' => 'Uno de los resultados a eliminar ya no está disponible en esta hoja.']);
            }
            $before['deleted_results'] = $deletions->toArray();
            foreach ($deletions as $result) {
                $result->delete();
            }

            foreach ($entries as $entry) {
                if (in_array($entry->competition_trial_id, $data['remove_trial_ids'])) {
                    if ($entry->trial->participation_kind !== 'individual' || $entry->results_exists) {
                        throw ValidationException::withMessages(['remove_trial_ids' => 'No se puede quitar una inscripción colectiva o con resultados.']);
                    }
                    $entry->members()->delete();
                    $entry->delete();
                    $entries->forget($entry->id);
                }
            }
            foreach ($data['add_trial_ids'] as $trialId) {
                // Recheck under the same competition lock used by existing writers.
                $addedTrial = $competition->trials()->whereKey($trialId)->where('participation_kind', 'individual')->first();
                if (! $addedTrial) {
                    throw ValidationException::withMessages(['add_trial_ids' => 'La prueba individual ya no está disponible.']);
                }
                if (! $entries->contains('competition_trial_id', $trialId)) {
                    $entry = $addedTrial->entries()->create(['name' => $participant->name]);
                    $entry->members()->create(['competition_participant_id' => $participant->id, 'name' => $participant->name]);
                    $entries->put($entry->id, $entry->load('trial'));
                }
            }
            $written = [];
            foreach ($data['rows'] as $key => $row) {
                if ($trial && empty($row['entry_id'])) {
                    throw ValidationException::withMessages(['rows.'.$key.'.entry_id' => 'Selecciona una inscripción de esta prueba.']);
                }
                $entry = filled($row['entry_id'] ?? null) ? $entries->get($row['entry_id']) : $entries->first(fn ($entry) => $entry->competition_trial_id === (int) $row['trial_id'] && $entry->trial->participation_kind === 'individual');
                if (! $entry || $entry->competition_trial_id !== (int) $row['trial_id']) {
                    throw ValidationException::withMessages(['rows.'.$key.'.trial_id' => 'La prueba no está inscrita para este atleta.']);
                }
                $result = filled($row['id'] ?? null) ? $entry->results()->find($row['id']) : new CompetitionResult;
                if (! $result) {
                    throw ValidationException::withMessages(['rows.'.$key.'.id' => 'El resultado no pertenece a esta participación.']);
                }
                $fields = [...array_fill_keys(array_keys(CompetitionResultRules::fields()), null), ...Arr::only($row, array_keys(CompetitionResultRules::fields()))];
                $validator = Validator::make($fields, CompetitionResultRules::fields(), [], CompetitionResultRules::attributes());
                $validator->after(fn ($validator) => CompetitionResultRules::check($validator, $entry, $fields, $result->id, false));
                if ($validator->fails()) {
                    throw ValidationException::withMessages(collect($validator->errors()->messages())->mapWithKeys(fn ($messages, $field) => ['rows.'.$key.'.'.$field => $messages])->all());
                }
                $before['results'][$key] = $result->exists ? $result->toArray() : null;
                $result->fill([...$fields, 'competition_entry_id' => $entry->id, 'recorded_by' => $actor])->save();
                $written[$key] = $result;
            }
            // Validate the final batch state so medal moves do not depend on row order.
            foreach ($written as $key => $result) {
                if ($result->medal && CompetitionResult::where('competition_entry_id', $result->competition_entry_id)
                    ->where('is_final', true)->whereNotNull('medal')->where('recognized_participant_id', $result->recognized_participant_id)
                    ->whereKeyNot($result->id)->exists()) {
                    throw ValidationException::withMessages(['rows.'.$key.'.medal' => 'Ya hay una medalla final para esta participación o reconocimiento.']);
                }
            }
            app(CompetitionRecords::class)->audit($competition, $actor, $action, $before, [
                'participant_id' => $participant?->id, 'trial_id' => $trial?->id, 'request_key' => $data['request_key'], 'fingerprint' => $fingerprint,
                'add_trial_ids' => $data['add_trial_ids'], 'remove_trial_ids' => $data['remove_trial_ids'],
                'delete_result_ids' => $deleteIds,
                'results' => collect($written)->map(fn ($result) => $result->toArray())->all(),
            ], 'Hoja de resultados del atleta guardada');
        });
    }
}
