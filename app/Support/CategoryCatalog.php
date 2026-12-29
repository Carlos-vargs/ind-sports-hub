<?php

namespace App\Support;

class CategoryCatalog
{
    public static function describe(string $name, string $discipline): array
    {
        $base = trim(preg_replace('/\s+/u', ' ', $name));
        $label = null;
        if (preg_match('/^(Sub\s+17|Juvenil)\s+([+-]?\d+(?:[.,]\d+)?\s*kg)$/iu', $base, $match)) {
            $base = $match[2];
            $label = $match[1];
        }

        return ['name' => $base, 'type_label' => $label, 'catalog_key' => hash('sha256', mb_strtolower(trim($discipline).'|'.$base)), 'needs_review' => (bool) preg_match('/^\d+$/', $base)];
    }
}
