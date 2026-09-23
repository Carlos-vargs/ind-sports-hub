<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class NotificationPreferencesUpdateRequest extends FormRequest
{
    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'institutional_updates' => ['required', 'boolean'],
            'record_activity' => ['required', 'boolean'],
            'reports_ready' => ['required', 'boolean'],
        ];
    }
}
