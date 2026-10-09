<?php

namespace App\Http\Requests;

use App\Support\SportsCatalogRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class NationalTeamRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('athletes.update');
    }

    public function rules(): array
    {
        $federation = $this->route('federation')->id;

        return [
            'name' => ['required', 'string', 'max:255'],
            'kind' => ['required', Rule::in(['selection', 'preselection'])],
            'category_id' => ['nullable', 'integer', SportsCatalogRules::category($this->route('federation')->id, array_filter([$this->route('team')?->category_id]))],
            'modality_id' => ['nullable', 'integer', SportsCatalogRules::modality($federation, $this->route('team')?->modality_id)],
            'is_active' => ['required', 'boolean'],
        ];
    }
}
