<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['source', 'external_key', 'model_type', 'model_id', 'fingerprint', 'provenance'])]
class FederationSourceRecord extends Model
{
    protected function casts(): array
    {
        return ['provenance' => 'array'];
    }
}
