<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['budget_allocation_id', 'user_id', 'from_status', 'to_status', 'observations'])]
class BudgetAllocationEvent extends Model
{
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
