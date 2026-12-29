<?php

namespace App\Http\Requests;

use App\Enums\NicaraguaDepartment;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfileUpdateRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',
                Rule::unique(User::class)->ignore($this->user()->id),
            ],
            'phone' => [
                'nullable',
                'string',
                'max:30',
                'regex:/^[0-9+\-\s()]+$/',
            ],
            'department' => [
                'required',
                Rule::enum(NicaraguaDepartment::class),
            ],
            'address' => ['nullable', 'string', 'max:500'],
            'federation_ids' => ['nullable', 'array'],
            'federation_ids.*' => [
                'integer',
                'distinct',
                Rule::exists('federations', 'id'),
            ],
            'role' => [
                'nullable',
                'string',
                Rule::exists('roles', 'name'),
            ],
        ];
    }
}
