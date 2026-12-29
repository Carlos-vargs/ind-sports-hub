<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

final class FederationAccess
{
    public static function allows(User $user, int $federationId): bool
    {
        return $user->can('federations.access-all')
            || $user->federations()->whereKey($federationId)->exists();
    }

    public static function constrain(Builder $query, User $user, string $column = 'federation_id'): Builder
    {
        return $user->can('federations.access-all')
            ? $query
            : $query->whereIn($column, $user->federations()->select('federations.id'));
    }
}
