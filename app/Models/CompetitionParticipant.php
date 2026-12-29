<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['competition_id', 'athlete_id', 'person_id', 'name', 'affiliation', 'role', 'status'])]
class CompetitionParticipant extends Model
{
    public function competition(): BelongsTo
    {
        return $this->belongsTo(Competition::class);
    }

    public function athlete(): BelongsTo
    {
        return $this->belongsTo(Athlete::class);
    }

    public function person(): BelongsTo
    {
        return $this->belongsTo(FederationPerson::class, 'person_id');
    }
}
