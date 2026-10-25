<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['competition_id', 'requested_by', 'request_key', 'currency', 'amount', 'expenses', 'notes', 'status', 'budget_allocation_id', 'reviewed_by', 'reviewed_at', 'review_notes'])]
class CompetitionBudgetRequest extends Model
{
    protected function casts(): array
    {
        return ['amount' => 'decimal:2', 'expenses' => 'array', 'reviewed_at' => 'datetime'];
    }

    public function competition(): BelongsTo
    {
        return $this->belongsTo(Competition::class);
    }

    public function allocation(): BelongsTo
    {
        return $this->belongsTo(BudgetAllocation::class, 'budget_allocation_id');
    }

    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function scopeVisibleTo(Builder $query, User $user): void
    {
        if (! $user->can('budget.view-all')) {
            $query->whereHas('competition', fn ($q) => $q->whereIn('federation_id', $user->federations()->select('federations.id')));
        }
    }
}
