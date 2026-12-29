<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['competition_entry_id', 'recognized_participant_id', 'phase', 'attempt', 'position', 'mark', 'unit', 'score', 'opponent_score', 'opponent', 'opponent_representation', 'outcome', 'is_final', 'medal', 'notes', 'recorded_by'])]
class CompetitionResult extends Model
{
    protected function casts(): array
    {
        return ['is_final' => 'boolean', 'mark' => 'decimal:4'];
    }

    public function entry(): BelongsTo
    {
        return $this->belongsTo(CompetitionEntry::class, 'competition_entry_id');
    }

    public function recognizedParticipant(): BelongsTo
    {
        return $this->belongsTo(CompetitionParticipant::class, 'recognized_participant_id');
    }
}
