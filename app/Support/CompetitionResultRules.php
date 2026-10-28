<?php

namespace App\Support;

use App\Models\CompetitionEntry;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Validation\Rule;

class CompetitionResultRules
{
    public static function attributes(string $prefix = ''): array
    {
        return collect([
            'recognized_participant_id' => 'reconocimiento individual',
            'phase' => 'fase', 'attempt' => 'intento', 'position' => 'posición',
            'mark' => 'marca', 'unit' => 'unidad', 'score' => 'puntuación propia',
            'opponent_score' => 'puntuación rival', 'opponent' => 'rival',
            'opponent_representation' => 'representación del rival', 'outcome' => 'desenlace',
            'is_final' => 'resultado final', 'medal' => 'medalla', 'notes' => 'observaciones',
        ])->mapWithKeys(fn ($label, $field) => [$prefix.$field => $label])->all();
    }

    public static function fields(): array
    {
        return [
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

    public static function check(Validator $validator, CompetitionEntry $entry, array $data, ?int $resultId = null, bool $checkAwards = true): void
    {
        if ($validator->errors()->isNotEmpty()) {
            return;
        }
        $recognized = $data['recognized_participant_id'] ?? null;
        if ($entry->trial->participation_kind === 'individual' && filled($recognized)) {
            $validator->errors()->add('recognized_participant_id', 'Los reconocimientos de integrantes corresponden a participaciones colectivas.');
        }
        if (filled($recognized) && ! $entry->members()->where('competition_participant_id', $recognized)->exists()) {
            $validator->errors()->add('recognized_participant_id', 'El reconocimiento debe corresponder a un integrante de esta participación.');
        }
        if (filled($data['medal'] ?? null) && ! ($data['is_final'] ?? false)) {
            $validator->errors()->add('medal', 'Las medallas corresponden a premios finales.');
        }
        if ($checkAwards && filled($data['medal'] ?? null) && $entry->results()->where('is_final', true)->whereNotNull('medal')
            ->where('recognized_participant_id', $recognized ?: null)->when($resultId, fn ($q) => $q->whereKeyNot($resultId))->exists()) {
            $validator->errors()->add('medal', 'Ya hay una medalla final para esta participación o reconocimiento.');
        }
    }
}
