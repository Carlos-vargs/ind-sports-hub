<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['federation_id', 'category_id', 'modality_id', 'name', 'kind', 'is_active'])]
class NationalTeam extends Model
{
    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function federation(): BelongsTo
    {
        return $this->belongsTo(Federation::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(SportsCategory::class, 'category_id');
    }

    public function modality(): BelongsTo
    {
        return $this->belongsTo(SportsModality::class, 'modality_id');
    }

    public function memberships(): HasMany
    {
        return $this->hasMany(NationalTeamMembership::class);
    }
}
