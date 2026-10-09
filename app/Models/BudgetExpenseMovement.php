<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use LogicException;

#[Fillable(['budget_allocation_id', 'competition_expense_id', 'recorded_by', 'kind', 'amount', 'operation_key', 'sequence', 'reason', 'snapshot', 'created_at'])]
class BudgetExpenseMovement extends Model
{
    public $timestamps = false;

    protected function casts(): array
    {
        return ['amount' => 'decimal:2', 'snapshot' => 'array', 'created_at' => 'datetime'];
    }

    protected static function booted(): void
    {
        static::updating(fn () => throw new LogicException('La bitácora financiera es inmutable.'));
        static::deleting(fn () => throw new LogicException('La bitácora financiera es inmutable.'));
    }

    public function expense(): BelongsTo
    {
        return $this->belongsTo(CompetitionExpense::class, 'competition_expense_id');
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
