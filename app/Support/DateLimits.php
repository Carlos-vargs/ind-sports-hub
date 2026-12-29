<?php

namespace App\Support;

use Closure;
use DateTimeInterface;

class DateLimits
{
    public static function bounds(string $profile = 'history'): array
    {
        $today = InstitutionalDate::today();
        $year = $today->year;

        return [
            'minDate' => ($year - ($profile === 'birth' ? 80 : 10)).'-01-01',
            'maxDate' => $profile === 'birth' ? $today->toDateString() : ($year + ($profile === 'planning' ? 2 : 0)).'-12-31',
        ];
    }

    public static function shared(): array
    {
        return [
            'history' => self::bounds(),
            'birth' => self::bounds('birth'),
            'planning' => self::bounds('planning'),
        ];
    }

    public static function yearRange(string $profile = 'history', bool $pastOnly = false): string
    {
        $bounds = self::bounds($profile);
        $max = (int) substr($bounds['maxDate'], 0, 4) - ($pastOnly ? 1 : 0);

        return 'between:'.substr($bounds['minDate'], 0, 4).','.$max;
    }

    public static function dateRule(string $profile = 'history', DateTimeInterface|string|null $original = null): Closure
    {
        $original = $original instanceof DateTimeInterface ? $original->format('Y-m-d') : $original;
        $bounds = self::bounds($profile);

        return static function (string $attribute, mixed $value, Closure $fail) use ($bounds, $original): void {
            if ($original !== null && $value === $original) {
                return;
            }
            if (is_string($value) && ($value < $bounds['minDate'] || $value > $bounds['maxDate'])) {
                $fail('La fecha debe estar entre '.$bounds['minDate'].' y '.$bounds['maxDate'].'.');
            }
        };
    }

    public static function yearRule(string $profile = 'history', int|string|null $original = null): Closure
    {
        $bounds = self::bounds($profile);
        $min = (int) substr($bounds['minDate'], 0, 4);
        $max = (int) substr($bounds['maxDate'], 0, 4);

        return static function (string $attribute, mixed $value, Closure $fail) use ($min, $max, $original): void {
            if ($original !== null && (string) $value === (string) $original) {
                return;
            }
            if (is_numeric($value) && ($value < $min || $value > $max)) {
                $fail("El año debe estar entre {$min} y {$max}.");
            }
        };
    }
}
