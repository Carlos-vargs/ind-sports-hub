<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\ValidatesSportsRecords;
use App\Services\AthletePoints;
use App\Support\DateLimits;
use App\Support\SportsCatalogRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AthletePerformanceRequest extends FormRequest
{
    use ValidatesSportsRecords;

    public function authorize(): bool
    {
        return $this->user()?->can('athletes.update') ?? false;
    }

    public function rules(): array
    {
        return [
            'category_id' => ['nullable', 'integer', SportsCatalogRules::category($this->route('federation')->id, array_filter([$this->route('performance')?->category_id]))],
            'results' => ['nullable', 'string', 'max:5000'],
            'gold_medals' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'silver_medals' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'bronze_medals' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'scope' => ['nullable', Rule::in(array_keys(AthletePoints::VALUES))],
            'year' => ['required', 'integer', DateLimits::yearRule('history', $this->route('performance')?->year)],
            'national_ranking' => ['nullable', 'required_without_all:international_ranking,achievements,results,gold_medals,silver_medals,bronze_medals', 'string', 'max:255'],
            'international_ranking' => ['nullable', 'required_without_all:national_ranking,achievements,results,gold_medals,silver_medals,bronze_medals', 'string', 'max:255'],
            'achievements' => ['nullable', 'required_without_all:national_ranking,international_ranking,results,gold_medals,silver_medals,bronze_medals', 'string', 'max:5000'],
        ];
    }

    public function messages(): array
    {
        return [
            'year.required' => 'Indica el año del logro.',
            'year.integer' => 'El año debe ser un número entero.',
            '*.required_without_all' => 'Registra un logro, resultado, cantidad de medallas o ranking.',
            '*.max' => 'El campo admite como máximo :max caracteres.',
        ];
    }
}
