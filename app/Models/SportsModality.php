<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['federation_id', 'name', 'is_active'])]
class SportsModality extends Model
{
    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function federation(): BelongsTo
    {
        return $this->belongsTo(Federation::class);
    }
}
