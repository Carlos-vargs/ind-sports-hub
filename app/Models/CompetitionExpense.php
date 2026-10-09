<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['competition_id', 'concept', 'amount', 'currency', 'kind', 'notes', 'recorded_by'])]
class CompetitionExpense extends Model
{
    protected function casts(): array
    {
        return ['amount' => 'decimal:2'];
    }
}
