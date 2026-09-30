<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['athlete_id', 'year', 'national_ranking', 'international_ranking', 'achievements', 'recorded_by'])]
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
}
