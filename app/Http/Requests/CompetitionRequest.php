<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\ValidatesSportsRecords;
use App\Models\Competition;
use App\Models\SportsDocument;
use App\Support\MoneyRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CompetitionRequest extends FormRequest
{
    use ValidatesSportsRecords;

    public function authorize(): bool
    {
        return $this->user()?->can($this->route('competition') ? 'competitions.update' : 'competitions.create') ?? false;
    }

    public function rules(): array
    {
        return [
            'federation_id' => ['required', 'integer', Rule::exists('federations', 'id')],
            'title' => ['required', 'string', 'max:255'],
            'scheduled_on' => ['required', 'date_format:Y-m-d', 'after_or_equal:1900-01-01', 'before_or_equal:2100-12-31'],
            'types' => ['nullable', 'array', 'max:4'],
            'types.*' => ['string', 'distinct', Rule::in(array_keys(Competition::TYPES))],
            'planning_notes' => ['nullable', 'string', 'max:5000'],
            'change_reason' => ['nullable', 'string', 'max:5000'],
            'results' => ['nullable', 'string', 'max:5000'],
            'attendance' => ['nullable', 'integer', 'min:0', 'max:2147483647'],
            'executed_amount' => MoneyRules::amount(),
            'referee_payment' => MoneyRules::amount(),
            ...$this->documentRules(SportsDocument::COMPETITION_TYPES),
            'documents.photograph' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'extensions:jpg,jpeg,png,webp', 'max:10240'],
        ];
    }
}
