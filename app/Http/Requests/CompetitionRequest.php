<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\ValidatesSportsRecords;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\SportsDocument;
use App\Support\MoneyRules;
use App\Support\SportsCatalogRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CompetitionRequest extends FormRequest
{
    use ValidatesSportsRecords;

    protected function prepareForValidation(): void
    {
        $competition = $this->route('competition');
        if ($this->boolean('sync_categories')) {
            $this->merge(['category_ids' => $this->input('category_ids', [])]);
        }
        $this->merge([
            'organizer' => filled($this->input('organizer')) ? trim($this->input('organizer')) : Federation::find($this->input('federation_id'))?->acronym,
            'calendar_year' => $this->input('calendar_year') ?? ($this->input('scheduled_on') ? substr($this->input('scheduled_on'), 0, 4) : $competition?->calendar_year),
            'ends_on' => $this->input('ends_on') ?? $this->input('scheduled_on'),
            'date_precision' => $this->input('date_precision', $this->input('scheduled_on') ? 'exact' : 'unknown'),
        ]);
    }

    public function after(): array
    {
        return [function ($validator) {
            $competition = $this->route('competition');
            if ($this->input('date_precision') === 'unknown' && ($this->filled('scheduled_on') || $this->filled('ends_on'))) {
                $validator->errors()->add('scheduled_on', 'Una fecha por confirmar debe quedar vacía.');
            }
            if ($competition && $competition->federation_id !== $this->integer('federation_id')) {
                $validator->errors()->add('federation_id', 'La federación de una actividad registrada no puede cambiar.');
            }
            if ($competition && (($this->input('status', $competition->status) !== $competition->status)
                || $this->input('scheduled_on') !== $competition->scheduled_on?->format('Y-m-d')
                || $this->input('ends_on') !== $competition->ends_on?->format('Y-m-d')) && ! $this->filled('change_reason')) {
                $validator->errors()->add('change_reason', 'Indica el motivo del cambio de fechas o estado.');
            }
            if ($this->filled('scheduled_on') && (int) substr($this->input('scheduled_on'), 0, 4) !== $this->integer('calendar_year')) {
                $validator->errors()->add('calendar_year', 'El año debe corresponder a la fecha de inicio.');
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
            'calendar_year' => ['required', 'integer', 'between:1900,2100'],
            'ends_on' => ['nullable', 'required_with:scheduled_on', 'date_format:Y-m-d', 'after_or_equal:scheduled_on', 'before_or_equal:2100-12-31'],
            'date_precision' => ['required', Rule::in(['exact', 'tentative', 'unknown'])],
            'activity_kind' => ['sometimes', Rule::in(array_keys(Competition::KINDS))],
            'status' => ['sometimes', Rule::in(array_keys(Competition::STATUSES))],
            'scope' => ['nullable', Rule::in(['municipal', 'departmental', 'regional', 'national', 'international'])],
            'venue' => ['nullable', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'organizer' => ['nullable', 'string', 'max:255'],
            'category_ids' => ['sometimes', 'array', 'max:100'],
            'category_ids.*' => ['required', 'integer', 'distinct', SportsCatalogRules::category($this->integer('federation_id'), $this->route('competition')?->categories()->pluck('sports_categories.id')->all() ?? [])],
            'expected_athletes' => ['nullable', 'integer', 'min:0'],
            'expected_staff' => ['nullable', 'integer', 'min:0'],
            'title' => ['required', 'string', 'max:255'],
            'scheduled_on' => ['nullable', 'required_unless:date_precision,unknown', 'date_format:Y-m-d', 'after_or_equal:1900-01-01', 'before_or_equal:2100-12-31'],
            'types' => ['nullable', 'array', 'max:4'],
            'types.*' => ['string', 'distinct', Rule::in(array_keys(Competition::TYPES))],
            'planning_notes' => ['nullable', 'string', 'max:5000'],
            'change_reason' => ['nullable', 'string', 'max:5000'],
            'results' => ['nullable', 'string', 'max:5000'],
            'attendance' => ['nullable', 'integer', 'min:0', 'max:2147483647'],
            'executed_amount' => $this->user()->can('competition-expenses.manage') ? MoneyRules::amount() : ['prohibited'],
            'referee_payment' => $this->user()->can('competition-expenses.manage') ? MoneyRules::amount() : ['prohibited'],
            ...$this->documentRules(SportsDocument::COMPETITION_TYPES),
            'documents.photograph' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'extensions:jpg,jpeg,png,webp', 'max:10240'],
        ];
    }
}
