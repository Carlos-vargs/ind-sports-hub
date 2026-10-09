<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['competition_id', 'category_id', 'modality_id', 'name', 'participation_kind'])]
class CompetitionTrial extends Model
{
    public function competition(): BelongsTo
    {
        return $this->belongsTo(Competition::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(SportsCategory::class, 'category_id');
    }

    public function modality(): BelongsTo
    {
        return $this->belongsTo(SportsModality::class, 'modality_id');
    }

    public function entries(): HasMany
    {
        return $this->hasMany(CompetitionEntry::class);
    }
}
