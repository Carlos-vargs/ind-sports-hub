<?php

namespace App\Http\Requests;

use App\Support\DateLimits;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class NationalTeamBulkMembershipRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('athletes.update');
    }

    public function rules(): array
    {
        return [
            'athlete_ids' => ['required', 'array', 'min:1', 'max:100'],
            'athlete_ids.*' => ['required', 'integer', 'distinct', Rule::exists('athletes', 'id')->where('federation_id', $this->route('federation')->id)],
            'joined_on' => ['nullable', 'date_format:Y-m-d', DateLimits::dateRule()],
            'notes' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
