<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['athlete_id', 'federation_id', 'year', 'category_id', 'status', 'is_high_performance', 'recorded_by', 'source'])]
class AthleteSeason extends Model
{
    protected function casts(): array
    {
        return ['year' => 'integer', 'is_high_performance' => 'boolean'];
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
