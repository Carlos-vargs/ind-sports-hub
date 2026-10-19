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
            'category_id' => ['nullable', 'integer', SportsCatalogRules::category($this->route('federation')->id, array_filter([$this->route('athlete')?->category_id]))->where(fn ($query) => $query->whereExists(fn ($base) => $base->selectRaw('1')->from('sports_category_bases')->whereColumn('sports_category_bases.id', 'sports_categories.base_id')->whereRaw('LOWER(sports_category_bases.discipline) = ?', [mb_strtolower((string) $this->input('discipline'))]))->when($this->route('athlete')?->category_id, fn ($query) => $query->orWhere('id', $this->route('athlete')->category_id)))],
            'is_high_performance' => ['nullable', 'boolean'],
            'birth_date' => ['nullable', 'date_format:Y-m-d', DateLimits::dateRule('birth', $this->route('athlete')?->birth_date)],
            'sex' => ['nullable', Rule::in(['male', 'female', 'other'])],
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
