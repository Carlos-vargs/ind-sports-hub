<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AthleteSeasonRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'year' => ['required', 'integer', 'between:1900,2100'],
            'status' => [(int) $this->input('year') === now()->year ? 'required' : 'nullable', 'in:active,inactive'],
            'is_high_performance' => ['nullable', 'boolean'],
            'category_id' => ['nullable', 'integer', Rule::exists('sports_categories', 'id')->where('federation_id', $this->route('federation')->id)],
        ];
    }
}
