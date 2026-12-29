<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['competition_id', 'concept', 'amount', 'currency', 'kind', 'notes', 'recorded_by', 'budget_allocation_id', 'funding_status', 'lock_version', 'voided_at', 'voided_by', 'void_reason'])]
class CompetitionExpense extends Model
{
    protected function casts(): array
    {
        return ['amount' => 'decimal:2', 'voided_at' => 'datetime', 'lock_version' => 'integer'];
    }

    protected static function booted(): void
    {
        static::creating(function (self $expense) {
            if ($expense->kind === 'planned' && ! array_key_exists('funding_status', $expense->getAttributes())) {
                $expense->funding_status = 'not_applicable';
            }
        });
    }

    public function allocation(): BelongsTo
    {
        return $this->belongsTo(BudgetAllocation::class, 'budget_allocation_id');
    }

    public function competition(): BelongsTo
    {
        return $this->belongsTo(Competition::class);
    }
}
