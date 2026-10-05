<?php

namespace App\Models;

use Database\Factories\AthleteFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

#[Fillable([
    'federation_id',
    'first_name',
    'last_name',
    'discipline',
    'category',
    'status',
    'profile_image_path',
    'age',
    'department',
    'identity_number',
    'from_school_sport',
    'academy',
    'has_passport',
    'category_id',
    'is_high_performance',
    'historical_key',
])]
class Athlete extends Model
{
    /** @use HasFactory<AthleteFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return ['age' => 'integer', 'from_school_sport' => 'boolean', 'has_passport' => 'boolean', 'is_high_performance' => 'boolean'];
    }

    /**
     * @return BelongsTo<Federation, $this>
     */
    public function federation(): BelongsTo
    {
        return $this->belongsTo(Federation::class);
    }

    public function performances(): HasMany
    {
        return $this->hasMany(AthletePerformance::class);
    }

    public function documents(): MorphMany
    {
        return $this->morphMany(SportsDocument::class, 'documentable');
    }

    public function seasons(): HasMany
    {
        return $this->hasMany(AthleteSeason::class);
    }

    public function sportsCategory(): BelongsTo
    {
        return $this->belongsTo(SportsCategory::class, 'category_id');
    }
}
