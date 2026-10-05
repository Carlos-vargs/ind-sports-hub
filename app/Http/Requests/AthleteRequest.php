<?php

namespace App\Http\Requests;

use App\Enums\NicaraguaDepartment;
use App\Http\Requests\Concerns\ValidatesSportsRecords;
use App\Models\SportsDocument;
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
            'discipline' => trim((string) $this->input('discipline')),
            'category' => filled($this->input('category'))
                ? trim((string) $this->input('category'))
                : null,
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'category_id' => ['nullable', 'integer', Rule::exists('sports_categories', 'id')->where('federation_id', $this->route('federation')->id)->where(fn ($query) => $query->whereRaw('LOWER(discipline) = ?', [mb_strtolower((string) $this->input('discipline'))]))],
            'is_high_performance' => ['nullable', 'boolean'],
            'age' => ['nullable', 'integer', 'between:0,130'],
            'department' => ['nullable', Rule::enum(NicaraguaDepartment::class)],
            'identity_number' => ['nullable', 'string', 'max:100'],
            'from_school_sport' => ['nullable', 'boolean'],
            'academy' => ['nullable', 'string', 'max:255'],
            'has_passport' => ['nullable', 'boolean'],
            ...$this->documentRules(SportsDocument::ATHLETE_TYPES),
            ...$this->reportRules([], ['national_ranking', 'international_ranking', 'achievements']),
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'discipline' => ['required', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:100'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ];
    }
}
