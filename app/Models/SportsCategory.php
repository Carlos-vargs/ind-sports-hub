<?php

namespace App\Models;

use App\Support\CategoryCatalog;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Validation\ValidationException;

#[Fillable(['federation_id', 'name', 'discipline', 'branch', 'sex', 'min_age', 'max_age', 'category_key', 'base_id', 'type_label', 'is_active'])]
class SportsCategory extends Model
{
    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    protected static function booted(): void
    {
        static::saving(function (self $type) {
            if (! $type->base_id) {
                $descriptor = CategoryCatalog::describe($type->name, $type->discipline);
                $base = SportsCategoryBase::firstOrCreate(['federation_id' => $type->federation_id, 'catalog_key' => $descriptor['catalog_key']], ['name' => $descriptor['name'], 'discipline' => $type->discipline, 'needs_review' => $descriptor['needs_review']]);
                $type->base_id = $base->id;
                $type->type_label ??= $descriptor['type_label'];
            }
        });
    }

    public function base(): BelongsTo
    {
        return $this->belongsTo(SportsCategoryBase::class, 'base_id');
    }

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

    public static function findCatalogType(int $federationId, array $data): ?self
    {
        $exact = static::where('federation_id', $federationId)->where('category_key', $data['category_key'] ?? static::key($data))->first();
        if ($exact) {
            return $exact;
        }
        $descriptor = CategoryCatalog::describe($data['name'], $data['discipline']);
        $query = static::where('federation_id', $federationId)->whereHas('base', fn ($base) => $base->where('catalog_key', $descriptor['catalog_key']))->where('type_label', $data['type_label'] ?? $descriptor['type_label']);
        foreach (['branch', 'sex', 'min_age', 'max_age'] as $field) {
            $query->where($field, $data[$field] ?? null);
        }
        $matches = $query->limit(2)->get();
        if ($matches->count() > 1) {
            throw ValidationException::withMessages(['category' => 'Categoría ambigua: concilia sus tipos antes de importar.']);
        }

        return $matches->first();
    }

    public static function firstOrCreateCatalogType(int $federationId, array $data): self
    {
        return static::findCatalogType($federationId, $data) ?? static::firstOrCreate(['federation_id' => $federationId, 'category_key' => static::key($data)], $data);
    }

    public static function options(Federation $federation)
    {
        return static::where('federation_id', $federation->id)->with('base:id,name,discipline,is_active')->orderBy('discipline')->orderBy('name')->get([
            'id', 'name', 'discipline', 'branch', 'sex', 'min_age', 'max_age', 'base_id', 'type_label', 'is_active',
        ]);
    }
}
