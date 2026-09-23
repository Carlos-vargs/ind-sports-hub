<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class FederationProfileUpdateRequest extends FormRequest
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'social_links' => ['required', 'array'],
            'social_links.facebook' => ['nullable', 'url:http,https', 'max:255'],
            'social_links.instagram' => ['nullable', 'url:http,https', 'max:255'],
            'social_links.youtube' => ['nullable', 'url:http,https', 'max:255'],
            'social_links.website' => ['nullable', 'url:http,https', 'max:255'],
        ];
    }
}
