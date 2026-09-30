<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;

#[Fillable(['federation_id', 'title', 'scheduled_on', 'types', 'planning_notes', 'change_reason', 'results', 'attendance', 'executed_amount', 'referee_payment', 'recorded_by'])]
class Competition extends Model
{
    public const TYPES = ['national' => 'Nacional', 'open' => 'Abierto', 'qualifier' => 'Clasificatorio', 'official' => 'Oficial'];

    protected function casts(): array
    {
        return ['scheduled_on' => 'date:Y-m-d', 'types' => 'array', 'attendance' => 'integer'];
    }

    public function federation(): BelongsTo
    {
        return $this->belongsTo(Federation::class);
    }

    public function documents(): MorphMany
    {
        return $this->morphMany(SportsDocument::class, 'documentable');
    }
}
