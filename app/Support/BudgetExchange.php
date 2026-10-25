<?php

namespace App\Support;

use InvalidArgumentException;

final class BudgetExchange
{
    public const RATE = '36.6243';

    /** Convert integer cents, rounding half up without floating point or large products. */
    public static function convert(int $cents, string $from, string $to, string $rate = self::RATE): int
    {
        if ($from === $to) {
            return $cents;
        }
        if (! in_array($from, ['NIO', 'USD'], true) || ! in_array($to, ['NIO', 'USD'], true) || ! preg_match('/^[1-9][0-9]*\.[0-9]{4}$/', $rate)) {
            throw new InvalidArgumentException('Moneda o tipo de cambio no válido.');
        }
        $scaled = (int) str_replace('.', '', $rate);
        [$numerator, $denominator] = $from === 'USD' ? [$scaled, 10000] : [10000, $scaled];

        return intdiv($cents, $denominator) * $numerator + intdiv(($cents % $denominator) * $numerator + intdiv($denominator, 2), $denominator);
    }
}
