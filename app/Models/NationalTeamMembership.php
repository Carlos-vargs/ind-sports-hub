<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['national_team_id', 'athlete_id', 'joined_on', 'left_on', 'notes'])]
class NationalTeamMembership extends Model
{
    protected function casts(): array
    {
        return ['joined_on' => 'date:Y-m-d', 'left_on' => 'date:Y-m-d'];
    }

    public function team(): BelongsTo
    {
        return $this->belongsTo(NationalTeam::class, 'national_team_id');
    }

    public function athlete(): BelongsTo
    {
        return $this->belongsTo(Athlete::class);
    }
}
