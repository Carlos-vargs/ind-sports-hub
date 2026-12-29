<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UserStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('users.block');
    }

    public function rules(): array
    {
        return [
            'blocked' => ['required', 'boolean'],
            'reason' => [Rule::requiredIf($this->boolean('blocked')), 'nullable', 'string', 'max:1000'],
        ];
    }
}
