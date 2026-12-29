<?php

namespace App\Support;

use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class CalendarPeriod
{
    public static function fromRequest(Request $request): array
    {
        if ($request->hasAny(['from', 'to'])) {
            return $request->validate([
                'from' => ['required', 'date_format:Y-m-d', DateLimits::dateRule('planning')],
                'to' => ['required', 'date_format:Y-m-d', 'after_or_equal:from', DateLimits::dateRule('planning')],
            ], [
                'from.required' => 'Selecciona la fecha desde la que deseas consultar.',
                'to.required' => 'Selecciona la fecha hasta la que deseas consultar.',
                '*.date_format' => 'Introduce una fecha válida con formato año-mes-día.',
                'to.after_or_equal' => 'La fecha final debe ser igual o posterior a la inicial.',
            ]);
        }

        // Existing year/month links continue to resolve to the same period.
        $legacy = $request->validate([
            'year' => ['nullable', 'integer', DateLimits::yearRange('planning')],
            'month' => ['nullable', 'integer', 'between:1,12'],
        ]);
        $year = (int) ($legacy['year'] ?? InstitutionalDate::today()->year);
        $month = isset($legacy['month']) ? (int) $legacy['month'] : null;
        $start = Carbon::createFromDate($year, $month ?? 1, 1);

        return [
            'from' => $start->toDateString(),
            'to' => ($month ? $start->endOfMonth() : $start->endOfYear())->toDateString(),
        ];
    }
}
