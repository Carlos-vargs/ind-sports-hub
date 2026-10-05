<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['id', 'federation_id', 'uploaded_by', 'filename', 'status', 'payload', 'expires_at', 'confirmed_at'])]
class SportsHistoryImport extends Model
{
    public $incrementing = false;

    protected $keyType = 'string';

    protected function casts(): array
    {
        return ['payload' => 'array', 'expires_at' => 'datetime', 'confirmed_at' => 'datetime'];
    }
}
