<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['federation_id', 'bank_code', 'account_number', 'holder', 'label', 'currency', 'is_active', 'updated_by'])]
class FederationBankAccount extends Model
{
    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function federation(): BelongsTo
    {
        return $this->belongsTo(Federation::class);
    }
}
