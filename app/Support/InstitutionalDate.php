<?php

namespace App\Support;

use Illuminate\Support\Carbon;

final class InstitutionalDate
{
    public const TIMEZONE = 'America/Managua';

    public static function today(): Carbon
    {
        // Civil dates use the same neutral timezone as Eloquent DATE casts.
        return Carbon::parse(now(self::TIMEZONE)->toDateString(), 'UTC');
    }

    public static function startUtc(string $date): Carbon
    {
        return Carbon::parse($date, self::TIMEZONE)->startOfDay()->utc();
    }
}
