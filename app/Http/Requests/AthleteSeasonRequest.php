<?php

namespace App\Http\Requests;

use App\Support\SportsCatalogRules;
use Illuminate\Foundation\Http\FormRequest;

class AthleteSeasonRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'year' => ['required', 'integer', 'between:1900,2100'],
            'status' => [(int) $this->input('year') === now()->year ? 'required' : 'nullable', 'in:active,inactive'],
            'is_high_performance' => ['nullable', 'boolean'],
            'category_id' => ['nullable', 'integer', SportsCatalogRules::category($this->route('federation')->id, array_filter([$this->route('athlete')?->seasons()->where('year', (int) $this->input('year'))->value('category_id')]))],
        ];
    }
}
