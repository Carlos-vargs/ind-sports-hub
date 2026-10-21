<?php

namespace App\Http\Requests;

use App\Enums\NicaraguaDepartment;
use App\Http\Requests\Concerns\ValidatesSportsRecords;
use App\Models\SportsDocument;
use App\Support\DateLimits;
use App\Support\SportsCatalogRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AthleteRequest extends FormRequest
{
    use ValidatesSportsRecords;

    protected function prepareForValidation(): void
    {
        $this->merge([
            'first_name' => trim((string) $this->input('first_name')),
            'last_name' => trim((string) $this->input('last_name')),
            'discipline' => $this->route('athlete')?->discipline ?? $this->route('federation')->name,
            'category' => filled($this->input('category'))
                ? trim((string) $this->input('category'))
                : null,
        ]);
    }

    private function identificationDocumentRules(): array
    {
        $rules = $this->documentRules(SportsDocument::ATHLETE_TYPES);
        foreach (array_keys(SportsDocument::IDENTIFICATION_TYPES) as $type) {
            if ($this->input('identification_type') !== $type) {
                $rules['documents.'.$type] = ['prohibited'];
            }
        }

        return $rules;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'category_id' => ['nullable', 'integer', SportsCatalogRules::category($this->route('federation')->id, array_filter([$this->route('athlete')?->category_id]))],
            'is_high_performance' => ['nullable', 'boolean'],
            'birth_date' => ['nullable', 'date_format:Y-m-d', DateLimits::dateRule('birth', $this->route('athlete')?->birth_date)],
            'sex' => ['nullable', Rule::in(['male', 'female', 'other'])],
            'age' => [Rule::excludeIf(filled($this->has('birth_date') ? $this->input('birth_date') : $this->route('athlete')?->birth_date)), 'nullable', 'integer', 'between:0,130'],
            'department' => ['nullable', Rule::enum(NicaraguaDepartment::class)],
            'identification_type' => ['nullable', Rule::in(array_keys(SportsDocument::IDENTIFICATION_TYPES))],
            'identity_number' => [Rule::excludeIf($this->input('identification_type') !== 'identity'), 'required_if:identification_type,identity', 'nullable', 'string', 'max:100'],
            'from_school_sport' => ['nullable', 'boolean'],
            'academy' => ['nullable', 'string', 'max:255'],
            ...$this->identificationDocumentRules(),
            ...$this->reportRules([], ['national_ranking', 'international_ranking', 'achievements']),
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'discipline' => ['required', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:100'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ];
    }
}
