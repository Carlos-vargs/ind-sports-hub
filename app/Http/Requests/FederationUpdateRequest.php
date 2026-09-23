<?php

namespace App\Http\Requests;

use App\Models\Federation;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;

class FederationUpdateRequest extends FederationStoreRequest
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Federation $federation */
        $federation = $this->route('federation');

        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique(Federation::class, 'name')->ignore($federation),
            ],
            'acronym' => [
                'required',
                'string',
                'max:20',
                'regex:/^[A-Z0-9.-]+$/',
                Rule::unique(Federation::class, 'acronym')->ignore($federation),
            ],
            'headquarters' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:2000'],
        ];
    }
}
