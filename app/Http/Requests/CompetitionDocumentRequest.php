<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CompetitionDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('competitions.update') ?? false;
    }

    public function rules(): array
    {
        return [
            'document' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'extensions:pdf,jpg,jpeg,png,webp', 'max:10240'],
        ];
    }

    public function messages(): array
    {
        return [
            'document.required' => 'Selecciona un documento para subir.',
            'document.file' => 'Selecciona un archivo válido.',
            'document.mimes' => 'El documento debe ser PDF, JPG, PNG o WEBP.',
            'document.extensions' => 'La extensión del documento debe ser PDF, JPG, PNG o WEBP.',
            'document.max' => 'El documento debe pesar como máximo 10 MB.',
        ];
    }
}
