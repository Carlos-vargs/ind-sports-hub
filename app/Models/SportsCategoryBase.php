<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['federation_id', 'name', 'discipline', 'catalog_key', 'is_active', 'needs_review'])]
class SportsCategoryBase extends Model
{
    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'needs_review' => 'boolean'];
    }

    public function types(): HasMany
    {
        return $this->hasMany(SportsCategory::class, 'base_id');
    }
}
