<?php

namespace App\Http\Requests;

use App\Support\DateLimits;
use App\Support\InstitutionalDate;
use App\Support\SportsCatalogRules;
use Illuminate\Foundation\Http\FormRequest;

class AthleteSeasonRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'year' => ['required', 'integer', DateLimits::yearRule('history', $this->route('athlete')?->seasons()->where('federation_id', $this->route('federation')->id)->where('year', (int) $this->input('year'))->value('year'))],
            'status' => [(int) $this->input('year') === InstitutionalDate::today()->year ? 'required' : 'nullable', 'in:active,inactive'],
            'is_high_performance' => ['nullable', 'boolean'],
            'category_id' => ['nullable', 'integer', SportsCatalogRules::category($this->route('federation')->id, array_filter([$this->route('athlete')?->seasons()->where('year', (int) $this->input('year'))->value('category_id')]))],
        ];
    }
}
