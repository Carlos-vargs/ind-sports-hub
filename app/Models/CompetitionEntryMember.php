<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['competition_entry_id', 'competition_participant_id', 'name'])]
class CompetitionEntryMember extends Model
{
    public $timestamps = false;

    protected $appends = ['athlete_id'];

    public function getAthleteIdAttribute(): ?int
    {
        return $this->participant?->athlete_id;
    }

    public function participant(): BelongsTo
    {
        return $this->belongsTo(CompetitionParticipant::class, 'competition_participant_id');
    }
}
