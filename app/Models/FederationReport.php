<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['federation_id', 'year', 'national_teams_count', 'reported_athletes_count', 'national_events_count', 'international_events_count', 'registered_associations_count', 'annual_trainings_count', 'high_performance_athletes_count', 'categories', 'medals', 'achievements', 'budget', 'national_ranking', 'international_ranking', 'recorded_by'])]
class FederationReport extends Model
{
    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'national_teams_count' => 'integer',
            'reported_athletes_count' => 'integer',
            'national_events_count' => 'integer',
            'international_events_count' => 'integer',
            'registered_associations_count' => 'integer',
            'annual_trainings_count' => 'integer',
            'high_performance_athletes_count' => 'integer',
        ];
    }

    public function federation(): BelongsTo
    {
        return $this->belongsTo(Federation::class);
    }
}
