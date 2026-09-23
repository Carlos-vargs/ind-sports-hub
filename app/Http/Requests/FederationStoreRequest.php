<?php

namespace App\Http\Requests;

use App\Models\Federation;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class FederationStoreRequest extends FormRequest
{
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
