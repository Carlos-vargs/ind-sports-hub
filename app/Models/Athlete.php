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
])]
class Athlete extends Model
{
    /** @use HasFactory<AthleteFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return ['age' => 'integer', 'from_school_sport' => 'boolean', 'has_passport' => 'boolean'];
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
}
