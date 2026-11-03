<?php

namespace App\Services;

use App\Models\Athlete;
use App\Models\AthleteSeason;
use App\Models\SportsCategory;
use App\Support\InstitutionalDate;

class AthleteHistory
{
    public function current(Athlete $athlete, int $userId): AthleteSeason
    {
        return $athlete->seasons()->updateOrCreate([
            'federation_id' => $athlete->federation_id, 'year' => InstitutionalDate::today()->year,
        ], [
            'category_id' => $athlete->category_id, 'status' => $athlete->status,
            'is_high_performance' => $athlete->is_high_performance, 'recorded_by' => $userId,
        ]);
    }

    public function categoryData(array $data, int $federationId): array
    {
        if (array_key_exists('category_id', $data)) {
            $category = filled($data['category_id']) ? SportsCategory::findOrFail($data['category_id']) : null;
            $data['category'] = $category?->base?->name ?? $category?->name;
            if ($category) {
                $data['discipline'] = $category->base?->discipline ?? $category->discipline;
            }
        } elseif (filled($data['category'] ?? null)) {
            // Compatibility for older clients; new UI always selects a category ID.
            $values = ['name' => trim($data['category']), 'discipline' => trim($data['discipline'])];
            $category = SportsCategory::firstOrCreateCatalogType($federationId, $values);
            $data['category_id'] = $category->id;
        } elseif (array_key_exists('category', $data)) {
            $data['category_id'] = null;
        }

        return $data;
    }

    public function performanceData(Athlete $athlete, array $data): array
    {
        $season = $athlete->seasons()->where('federation_id', $athlete->federation_id)
            ->where('year', '<=', $data['year'])->orderByDesc('year')->first();

        return [...$data, 'federation_id' => $athlete->federation_id,
            'category_id' => $data['category_id'] ?? $season?->category_id];
    }
}
