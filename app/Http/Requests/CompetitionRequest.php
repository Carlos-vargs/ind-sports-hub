<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\ValidatesSportsRecords;
use App\Models\Competition;
use App\Models\Federation;
use App\Support\DateLimits;
use App\Support\SportsCatalogRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CompetitionRequest extends FormRequest
{
    use ValidatesSportsRecords;

    protected function prepareForValidation(): void
    {
        if ($this->boolean('sync_categories')) {
            $this->merge(['category_ids' => $this->input('category_ids', [])]);
        }
        $date = $this->input('scheduled_on');
        $competition = $this->route('competition');
        $unchangedDate = $competition && $date === $competition->scheduled_on?->toDateString();
        $types = $this->input('types');
        $territories = is_array($types) ? array_values(array_intersect(array_keys(Competition::TERRITORIAL_TYPES), array_filter($types, 'is_string'))) : [];
        $previousScope = $this->route('competition')?->scope;
        $this->merge([
            'types' => $types,
            'organizer' => Federation::find($this->integer('federation_id'))?->acronym,
            'calendar_year' => is_string($date) ? substr($date, 0, 4) : null,
            'ends_on' => $unchangedDate ? $competition->ends_on?->toDateString() : $date,
            'date_precision' => 'exact',
            'scope' => in_array($previousScope, $territories, true) ? $previousScope : ($territories[count($territories) - 1] ?? null),
            'change_reason' => $this->input('status', $this->route('competition')?->status) === 'cancelled' ? $this->input('change_reason') : null,
        ]);
    }

    public function after(): array
    {
        return [function ($validator) {
            $competition = $this->route('competition');
            if ($competition && $competition->federation_id !== $this->integer('federation_id')) {
                $validator->errors()->add('federation_id', 'La federación de una actividad registrada no puede cambiar.');
            }
        }];
    }

    public function authorize(): bool
    {
        return $this->user()?->can($this->route('competition') ? 'competitions.update' : 'competitions.create') ?? false;
    }

    public function rules(): array
    {
        return [
            'federation_id' => ['required', 'integer', Rule::exists('federations', 'id')],
            'calendar_year' => ['required', 'integer', DateLimits::yearRule('planning', $this->route('competition')?->calendar_year)],
            'ends_on' => ['nullable', Rule::requiredIf(! $this->route('competition') || $this->input('scheduled_on') !== $this->route('competition')->scheduled_on?->toDateString()), 'date_format:Y-m-d', 'after_or_equal:scheduled_on', DateLimits::dateRule('planning', $this->route('competition')?->ends_on)],
            'date_precision' => ['required', Rule::in(['exact', 'tentative', 'unknown'])],
            'activity_kind' => ['sometimes', Rule::in(array_keys(Competition::KINDS))],
            'status' => ['sometimes', Rule::in(array_keys(Competition::STATUSES))],
            'scope' => ['nullable'],
            'venue' => ['nullable', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'organizer' => ['nullable', 'string', 'max:255'],
            'category_ids' => ['sometimes', 'array', 'max:100'],
            'category_ids.*' => ['required', 'integer', 'distinct', SportsCatalogRules::category($this->integer('federation_id'), $this->route('competition')?->categories()->pluck('sports_categories.id')->all() ?? [])],
            'expected_athletes' => ['missing'],
            'expected_staff' => ['missing'],
            'title' => ['required', 'string', 'max:255'],
            'scheduled_on' => ['required', 'date_format:Y-m-d', DateLimits::dateRule('planning', $this->route('competition')?->scheduled_on)],
            'types' => ['nullable', 'array', 'max:'.count(Competition::TYPES)],
            'types.*' => ['string', 'distinct', Rule::in(array_keys(Competition::TYPES))],
            'planning_notes' => ['nullable', 'string', 'max:5000'],
            'change_reason' => [Rule::requiredIf($this->input('status', $this->route('competition')?->status) === 'cancelled'), 'nullable', 'string', 'max:5000'],
            'results' => ['missing'],
            'attendance' => ['missing'],
            'executed_amount' => ['missing'],
            'referee_payment' => ['missing'],
            'documents' => ['missing'],
        ];
    }
}
