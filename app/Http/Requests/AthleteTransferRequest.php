<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AthleteTransferRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('athletes.update') && $this->user()->can('federations.access-all');
    }

    public function attributes(): array
    {
        return ['destination_federation_id' => 'federación de destino', 'notes' => 'observación'];
    }

    public function rules(): array
    {
        return [
            'destination_federation_id' => ['required', 'integer', 'exists:federations,id'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
