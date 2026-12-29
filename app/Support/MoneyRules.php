<?php

namespace App\Support;

final class MoneyRules
{
    /** Decimal strings only: no exponents, negatives, units, or thousands separators. */
    public static function amount(bool $required = false): array
    {
        return ['bail', $required ? 'required' : 'nullable', 'numeric', 'regex:/^(?:0|[1-9][0-9]{0,11})(?:\.[0-9]{1,2})?$/', $required ? 'gt:0' : 'min:0'];
    }
}
