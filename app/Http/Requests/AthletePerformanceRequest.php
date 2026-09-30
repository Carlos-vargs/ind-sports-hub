<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\ValidatesSportsRecords;
use Illuminate\Foundation\Http\FormRequest;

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
            'year' => ['required', 'integer', 'between:1900,2100'],
            'national_ranking' => ['nullable', 'required_without_all:international_ranking,achievements', 'string', 'max:255'],
            'international_ranking' => ['nullable', 'required_without_all:national_ranking,achievements', 'string', 'max:255'],
            'achievements' => ['nullable', 'required_without_all:national_ranking,international_ranking', 'string', 'max:5000'],
        ];
    }

    public function messages(): array
    {
        return [
            'year.required' => 'Indica el año del logro.',
            'year.integer' => 'El año debe ser un número entero.',
            'year.between' => 'El año debe estar entre 1900 y 2100.',
            '*.required_without_all' => 'Registra un logro o al menos un ranking.',
            '*.max' => 'El campo admite como máximo :max caracteres.',
        ];
    }
}
