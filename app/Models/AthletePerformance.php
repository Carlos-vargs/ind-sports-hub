<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['athlete_id', 'scope', 'year', 'national_ranking', 'international_ranking', 'achievements', 'recorded_by', 'federation_id', 'category_id', 'results', 'gold_medals', 'silver_medals', 'bronze_medals', 'historical_reference', 'competition_result_id'])]
class AthletePerformance extends Model
{
    protected function casts(): array
    {
        return [
            'year' => 'integer',
        ];
    }

    public function athlete(): BelongsTo
    {
        return $this->belongsTo(Athlete::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(SportsCategory::class, 'category_id');
    }
}
