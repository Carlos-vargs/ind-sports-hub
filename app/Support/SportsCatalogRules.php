<?php

namespace App\Support;

use Illuminate\Validation\Rule;

class SportsCatalogRules
{
    public static function category(int $federation, array $existing = [])
    {
        return Rule::exists('sports_categories', 'id')->where('federation_id', $federation)->where(fn ($q) => $q->where(function ($active) {
            $active->where('is_active', true)->whereExists(fn ($base) => $base->selectRaw('1')->from('sports_category_bases')->whereColumn('sports_category_bases.id', 'sports_categories.base_id')->where('sports_category_bases.is_active', true));
        })->when($existing, fn ($q) => $q->orWhereIn('id', $existing)));
    }

    public static function modality(int $federation, ?int $existing = null)
    {
        return Rule::exists('sports_modalities', 'id')->where('federation_id', $federation)->where(fn ($q) => $q->where('is_active', true)->when($existing, fn ($q) => $q->orWhere('id', $existing)));
    }
}
