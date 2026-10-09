<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['competition_trial_id', 'national_team_id', 'name'])]
class CompetitionEntry extends Model
{
    public function trial(): BelongsTo
    {
        return $this->belongsTo(CompetitionTrial::class, 'competition_trial_id');
    }

    public function team(): BelongsTo
    {
        return $this->belongsTo(NationalTeam::class, 'national_team_id');
    }

    public function members(): HasMany
    {
        return $this->hasMany(CompetitionEntryMember::class);
    }

    public function results(): HasMany
    {
        return $this->hasMany(CompetitionResult::class);
    }
}
