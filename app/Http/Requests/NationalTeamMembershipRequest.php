<?php

namespace App\Http\Requests;

use App\Support\DateLimits;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class NationalTeamMembershipRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('athletes.update');
    }

    public function rules(): array
    {
        return [
            'athlete_id' => ['required', 'integer', Rule::exists('athletes', 'id')->where('federation_id', $this->route('federation')->id)],
            'joined_on' => ['nullable', 'date_format:Y-m-d', DateLimits::dateRule('history', $this->route('membership')?->joined_on)],
            'left_on' => ['nullable', 'date_format:Y-m-d', DateLimits::dateRule('history', $this->route('membership')?->left_on), ...($this->filled('joined_on') ? ['after_or_equal:joined_on'] : [])],
            'notes' => ['nullable', 'string', 'max:5000'],
        ];
    }

    public function after(): array
    {
        return [function ($validator) {
            $query = $this->route('team')->memberships()->where('athlete_id', $this->integer('athlete_id'))->whereNull('left_on');
            if ($membership = $this->route('membership')) {
                $query->whereKeyNot($membership->id);
                if ($membership->athlete_id !== $this->integer('athlete_id')) {
                    $validator->errors()->add('athlete_id', 'No se puede cambiar el atleta de una membresía.');
                }
            }
            if (! $this->filled('left_on') && $query->exists()) {
                $validator->errors()->add('athlete_id', 'Ya existe una membresía abierta para este atleta.');
            }
        }];
    }
}
