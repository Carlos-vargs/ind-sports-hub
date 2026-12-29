<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable(['exchange_rate', 'is_simulated', 'federation_id', 'bank_account_id', 'account_holder', 'reference', 'amount', 'rendered_amount', 'bank_name', 'destination_account', 'currency', 'issued_on', 'period_year', 'period_month', 'rendered_year', 'rendered_month', 'concept', 'check_number', 'transfer_number', 'observations', 'daf_responsible', 'planning_responsible', 'federation_followup_responsible', 'accounting_analyst', 'status', 'created_by', 'accepted_by', 'accepted_at'])]
class BudgetAllocation extends Model
{
    protected function casts(): array
    {
        return ['exchange_rate' => 'decimal:4', 'is_simulated' => 'boolean', 'amount' => 'decimal:2', 'rendered_amount' => 'decimal:2', 'issued_on' => 'date:Y-m-d', 'accepted_at' => 'datetime'];
    }

    public function fundingRequest(): HasOne
    {
        return $this->hasOne(CompetitionBudgetRequest::class, 'budget_allocation_id');
    }

    public function federation(): BelongsTo
    {
        return $this->belongsTo(Federation::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function recipient(): BelongsTo
    {
        return $this->belongsTo(User::class, 'accepted_by');
    }

    public function events(): HasMany
    {
        return $this->hasMany(BudgetAllocationEvent::class);
    }

    public function scopeVisibleTo(Builder $query, User $user): void
    {
        if (! $user->can('budget.view-all')) {
            $query->whereIn('federation_id', $user->federations()->select('federations.id'));
        }
    }

    public function movements(): HasMany
    {
        return $this->hasMany(BudgetExpenseMovement::class);
    }

    public static function acceptedTotal(int $federationId, int $year, string $currency = 'NIO'): string
    {
        $cents = 0;
        foreach (static::where('federation_id', $federationId)->where('period_year', $year)->where('status', 'accepted')->where('is_simulated', false)->where('currency', $currency)->pluck('amount') as $amount) {
            $parts = explode('.', (string) $amount);
            $cents += (int) $parts[0] * 100 + (int) str_pad($parts[1] ?? '', 2, '0');
        }

        return intdiv($cents, 100).'.'.str_pad((string) ($cents % 100), 2, '0', STR_PAD_LEFT);
    }
}
