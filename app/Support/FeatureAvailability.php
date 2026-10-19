<?php

namespace App\Support;

use App\Exceptions\FeatureUnavailable;

class FeatureAvailability
{
    public static function state(string $feature): array
    {
        $value = config("availability.$feature");
        if (! is_array($value) || ! in_array($value['state'] ?? null, ['available', 'maintenance', 'disabled'], true)) {
            throw new \LogicException("Invalid availability configuration: $feature");
        }

        return ['state' => $value['state'], 'message' => $value['message'] ?? null];
    }

    public static function ensureAvailable(string $feature): void
    {
        $state = self::state($feature);
        if ($state['state'] !== 'available') {
            throw new FeatureUnavailable($feature, $state);
        }
    }
}
