<?php

namespace App\Policies;

use App\Models\BudgetAllocation;
use App\Models\User;

class BudgetAllocationPolicy
{
    public function view(User $user, BudgetAllocation $allocation): bool
    {
        return $user->can('budget.view-all') || ($user->can('budget.view') && $user->federations()->whereKey($allocation->federation_id)->exists());
    }

    public function accept(User $user, BudgetAllocation $allocation): bool
    {
        return $user->can('budget.accept') && $user->federations()->whereKey($allocation->federation_id)->exists();
    }

    public function cancel(User $user, BudgetAllocation $allocation): bool
    {
        return $user->can('budget.cancel') && $user->can('budget.view-all');
    }
}
