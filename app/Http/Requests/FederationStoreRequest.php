<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\ValidatesSportsRecords;
use App\Models\Federation;
use App\Models\SportsDocument;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class FederationStoreRequest extends FormRequest
{
    use ValidatesSportsRecords;

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => trim((string) $this->input('name')),
            'acronym' => mb_strtoupper(trim((string) $this->input('acronym'))),
            'headquarters' => trim((string) $this->input('headquarters')),
            'description' => trim((string) $this->input('description')),
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'is_olympic' => ['nullable', 'boolean'],
            ...$this->documentRules(SportsDocument::FEDERATION_TYPES),
            ...$this->reportRules(['national_teams_count', 'reported_athletes_count', 'national_events_count', 'international_events_count', 'registered_associations_count', 'annual_trainings_count', 'high_performance_athletes_count'], ['categories', 'medals', 'achievements', 'budget', 'national_ranking', 'international_ranking']),
            'name' => ['required', 'string', 'max:255', Rule::unique(Federation::class, 'name')],
            'acronym' => [
                'required',
                'string',
                'max:20',
                'regex:/^[A-Z0-9.-]+$/',
                Rule::unique(Federation::class, 'acronym'),
            ],
            'headquarters' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:2000'],
        ];
    }
}
