<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['federation_id', 'name', 'discipline', 'branch', 'sex', 'min_age', 'max_age', 'category_key'])]
class SportsCategory extends Model
{
    public function federation(): BelongsTo
    {
        return $this->belongsTo(Federation::class);
    }

    public static function key(array $data): string
    {
        return hash('sha256', mb_strtolower(implode('|', array_map(
            fn ($field) => trim((string) ($data[$field] ?? '')),
            ['discipline', 'name', 'branch', 'sex', 'min_age', 'max_age'],
        ))));
    }

    public static function options(Federation $federation)
    {
        return static::where('federation_id', $federation->id)->orderBy('discipline')->orderBy('name')->get([
            'id', 'name', 'discipline', 'branch', 'sex', 'min_age', 'max_age',
        ]);
    }
}
