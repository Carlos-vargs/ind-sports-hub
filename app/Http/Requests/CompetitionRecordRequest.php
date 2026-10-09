<?php

namespace App\Http\Requests;

use App\Models\CompetitionEntry;
use App\Models\CompetitionParticipant;
use App\Models\User;
use App\Support\MoneyRules;
use App\Support\SportsCatalogRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CompetitionRecordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can($this->routeIs('competitions.expenses.*') ? 'competition-expenses.manage' : 'competitions.update');
    }

    public function rules(): array
    {
        $federationId = $this->route('competition')->federation_id;
        $competitionId = $this->route('competition')->id;
        if ($this->routeIs('competitions.people.*')) {
            return [
                'name' => ['required', 'string', 'max:255'],
                'affiliation' => ['required', 'string', 'max:255'],
                'role' => ['required', 'string', 'max:255'],
                'user_id' => ['nullable', 'integer', 'exists:users,id'],
            ];
        }
        if ($this->routeIs('competitions.participants.*')) {
            return [
                'athlete_id' => ['nullable', 'required_without:person_id', 'prohibits:person_id', 'integer', Rule::exists('athletes', 'id')->where('federation_id', $federationId)],
                'person_id' => ['nullable', 'required_without:athlete_id', 'prohibits:athlete_id', 'integer', Rule::exists('federation_people', 'id')->where('federation_id', $federationId)],
                'role' => ['required', 'string', 'max:255'],
                'status' => ['required', Rule::in(['called', 'participated', 'withdrawn'])],
            ];
        }
        if ($this->routeIs('competitions.trials.*')) {
            return [
                'name' => ['required', 'string', 'max:255'],
                'category_id' => ['nullable', 'integer', SportsCatalogRules::category($federationId, array_filter([$this->route('trial')?->category_id]))],
                'modality_id' => ['nullable', 'integer', SportsCatalogRules::modality($federationId, $this->route('trial')?->modality_id)],
                'participation_kind' => ['required', Rule::in(['individual', 'team'])],
            ];
        }
        if ($this->routeIs('competitions.entries.*')) {
            return [
                'competition_trial_id' => ['required', 'integer', Rule::exists('competition_trials', 'id')->where('competition_id', $competitionId)],
                'national_team_id' => ['nullable', 'integer', Rule::exists('national_teams', 'id')->where('federation_id', $federationId)],
                'name' => ['required', 'string', 'max:255'],
                'participant_ids' => ['required', 'array', 'min:1', 'max:100'],
                'participant_ids.*' => ['required', 'integer', 'distinct', Rule::exists('competition_participants', 'id')->where('competition_id', $competitionId)->whereNotNull('athlete_id')],
            ];
        }
        if ($this->routeIs('competitions.expenses.*')) {
            return [
                'budget_allocation_id' => ['nullable', 'integer'],
                'reason' => [$this->route('expense') ? 'required' : 'nullable', 'string', 'max:5000'],
                'request_key' => ['nullable', 'uuid'],
                'lock_version' => ['nullable', 'integer', 'min:0'],
                'void' => ['sometimes', 'boolean'],
                'concept' => ['required', 'string', 'max:255'],
                'amount' => ['required', ...MoneyRules::amount()],
                'currency' => ['required', Rule::in(['NIO', 'USD'])],
                'kind' => ['required', Rule::in(['planned', 'executed'])],
                'notes' => ['nullable', 'string', 'max:5000'],
            ];
        }

        return [
            'competition_entry_id' => ['required', 'integer', Rule::exists('competition_entries', 'id')->whereIn('competition_trial_id', $this->route('competition')->trials()->select('id'))],
            'recognized_participant_id' => ['nullable', 'integer', 'exists:competition_participants,id'],
            'phase' => ['required', 'string', 'max:255'],
            'attempt' => ['nullable', 'integer', 'min:1'],
            'position' => ['nullable', 'integer', 'min:1'],
            'mark' => ['nullable', 'numeric', 'regex:/^\d{1,14}(\.\d{1,4})?$/'],
            'unit' => ['nullable', 'required_with:mark', 'string', 'max:30'],
            'score' => ['nullable', 'string', 'max:100'],
            'opponent_score' => ['nullable', 'string', 'max:100'],
            'opponent' => ['nullable', 'string', 'max:255'],
            'opponent_representation' => ['nullable', 'string', 'max:255'],
            'outcome' => ['nullable', Rule::in(['win', 'loss', 'draw', 'qualified', 'eliminated', 'disqualified', 'did_not_start', 'did_not_finish'])],
            'is_final' => ['required', 'boolean'],
            'medal' => ['nullable', Rule::in(['gold', 'silver', 'bronze'])],
            'notes' => ['nullable', 'string', 'max:5000'],
        ];
    }

    public function after(): array
    {
        return [function ($validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }
            if ($this->routeIs('competitions.people.*') && $this->filled('user_id')) {
                $user = User::find($this->integer('user_id'));
                if (! $user->can('federations.access-all') && ! $user->federations()->whereKey($this->route('competition')->federation_id)->exists()) {
                    $validator->errors()->add('user_id', 'El usuario no pertenece al ámbito institucional o federativo indicado.');
                }
            }
            if ($this->routeIs('competitions.participants.*')) {
                $query = CompetitionParticipant::where('competition_id', $this->route('competition')->id);
                $field = $this->filled('athlete_id') ? 'athlete_id' : 'person_id';
                $query->where($field, $this->integer($field));
                if ($participant = $this->route('participant')) {
                    $query->whereKeyNot($participant->id);
                    if ($this->integer($field) !== $participant->$field) {
                        $validator->errors()->add($field, 'La identidad de un participante registrado no puede cambiar.');
                    }
                }
                if ($query->exists()) {
                    $validator->errors()->add($field, 'La persona ya está convocada para esta actividad.');
                }
            }
            if ($this->routeIs('competitions.trials.*') && ($trial = $this->route('trial')) && $trial->entries()->exists() && $trial->participation_kind !== $this->input('participation_kind')) {
                $validator->errors()->add('participation_kind', 'La prueba ya tiene participaciones; conserva el tipo de participación.');
            }
            if ($this->routeIs('competitions.entries.*')) {
                $trial = $this->route('competition')->trials()->find($this->integer('competition_trial_id'));
                if ($trial->participation_kind === 'individual' && (count($this->input('participant_ids')) !== 1 || $this->filled('national_team_id'))) {
                    $validator->errors()->add('participant_ids', 'Una participación individual requiere un atleta y no admite un equipo.');
                }
                if ($trial->participation_kind === 'individual') {
                    $duplicates = $trial->entries()->whereHas('members', fn ($query) => $query->whereIn('competition_participant_id', $this->input('participant_ids')));
                    if ($existing = $this->route('entry')) {
                        $duplicates->whereKeyNot($existing->id);
                    }
                    if ($duplicates->exists()) {
                        $validator->errors()->add('participant_ids', 'El atleta ya está inscrito en esta prueba. Registre sus fases en la participación existente.');
                    }
                }
                $participants = CompetitionParticipant::whereIn('id', $this->input('participant_ids'))->get();
                if ($participants->contains('status', 'withdrawn')) {
                    $validator->errors()->add('participant_ids', 'No se puede inscribir una persona retirada.');
                }
            }
            if ($this->routeIs('competitions.results.*')) {
                $entry = CompetitionEntry::find($this->integer('competition_entry_id'));
                if ($entry->trial->participation_kind === 'individual' && $this->filled('recognized_participant_id')) {
                    $validator->errors()->add('recognized_participant_id', 'Los reconocimientos de integrantes corresponden a participaciones colectivas.');
                }
                if ($this->filled('recognized_participant_id') && ! $entry->members()->where('competition_participant_id', $this->integer('recognized_participant_id'))->exists()) {
                    $validator->errors()->add('recognized_participant_id', 'El reconocimiento debe corresponder a un integrante de esta participación.');
                }
                if ($this->filled('medal') && ! $this->boolean('is_final')) {
                    $validator->errors()->add('medal', 'Las medallas corresponden a premios finales.');
                }
                $awards = $entry->results()->where('is_final', true)->whereNotNull('medal')
                    ->where('recognized_participant_id', $this->input('recognized_participant_id'));
                if ($result = $this->route('result')) {
                    $awards->whereKeyNot($result->id);
                }
                if ($this->filled('medal') && $awards->exists()) {
                    $validator->errors()->add('medal', 'Ya hay una medalla final para esta participación o reconocimiento.');
                }
            }
        }];
    }
}
