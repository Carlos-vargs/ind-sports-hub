<?php

namespace App\Http\Requests;

use App\Models\CompetitionEntry;
use App\Models\CompetitionParticipant;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BulkCompetitionParticipationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('competitions.update');
    }

    public function rules(): array
    {
        $event = $this->route('competition');
        $athlete = Rule::exists('athletes', 'id')->where('federation_id', $event->federation_id);

        return [
            'request_key' => ['required', 'uuid'],
            'athlete_ids' => ['required', 'array', 'min:1', 'max:100'],
            'athlete_ids.*' => ['required', 'integer', 'distinct', $athlete],
            'assignments' => ['present', 'array', 'max:100'],
            'assignments.*.trial_id' => ['required', 'integer', 'distinct', Rule::exists('competition_trials', 'id')->where('competition_id', $event->id)->where('participation_kind', 'individual')],
            'assignments.*.athlete_ids' => ['required', 'array', 'min:1', 'max:100'],
            'assignments.*.athlete_ids.*' => ['required', 'integer', $athlete],
            'teams' => ['present', 'array', 'max:100'],
            'teams.*.trial_id' => ['required', 'integer', Rule::exists('competition_trials', 'id')->where('competition_id', $event->id)->where('participation_kind', 'team')],
            'teams.*.name' => ['required', 'string', 'max:255'],
            'teams.*.national_team_id' => ['nullable', 'integer', Rule::exists('national_teams', 'id')->where('federation_id', $event->federation_id)],
            'teams.*.athlete_ids' => ['required', 'array', 'min:1', 'max:100'],
            'teams.*.athlete_ids.*' => ['required', 'integer', $athlete],
        ];
    }

    public function after(): array
    {
        return [function ($validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }
            $selected = array_map('intval', $this->input('athlete_ids'));
            $event = $this->route('competition');
            if (CompetitionParticipant::where('competition_id', $event->id)->whereIn('athlete_id', $selected)->where('status', 'withdrawn')->exists()) {
                $validator->errors()->add('athlete_ids', 'Reactiva explícitamente a los atletas retirados antes de inscribirlos.');
            }
            $teamNames = [];
            foreach (['assignments', 'teams'] as $section) {
                foreach ($this->input($section) as $i => $row) {
                    if (count(array_unique(array_map('intval', $row['athlete_ids']))) !== count($row['athlete_ids'])) {
                        $validator->errors()->add($section.'.'.$i.'.athlete_ids', 'Un atleta aparece repetido en la misma inscripción.');
                    }
                    if (array_diff(array_map('intval', $row['athlete_ids']), $selected)) {
                        $validator->errors()->add($section.'.'.$i.'.athlete_ids', 'La nómina debe incluir únicamente atletas seleccionados.');
                    }
                    if ($section === 'teams') {
                        $key = $row['trial_id'].'|'.trim($row['name']);
                        if (in_array($key, $teamNames, true)) {
                            $validator->errors()->add('teams.'.$i.'.name', 'El equipo aparece dos veces en la misma prueba.');
                        }
                        $teamNames[] = $key;
                        $existing = CompetitionEntry::where('competition_trial_id', $row['trial_id'])->where('name', trim($row['name']))->with('members.participant')->get();
                        foreach ($existing as $entry) {
                            $roster = $entry->members->map(fn ($member) => $member->participant->athlete_id)->sort()->values()->all();
                            $incoming = collect($row['athlete_ids'])->map(fn ($id) => (int) $id)->sort()->values()->all();
                            if ($roster !== $incoming || $entry->national_team_id !== (filled($row['national_team_id'] ?? null) ? (int) $row['national_team_id'] : null)) {
                                $validator->errors()->add('teams.'.$i.'.name', 'Este equipo ya existe con otra nómina o selección. Edítalo desde su participación.');
                            }
                        }
                    }
                }
            }
        }];
    }
}
