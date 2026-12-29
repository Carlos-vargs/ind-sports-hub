<?php

namespace App\Models;

use Database\Factories\FederationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

#[Fillable([
    'declared_athletes_count', 'declared_athletes_year',
    'name',
    'acronym',
    'headquarters',
    'description',
    'social_links',
    'logo_path',
    'cover_image_path',
    'is_olympic',
    'bank_codes',
])]
class Federation extends Model
{
    /** @use HasFactory<FederationFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'declared_athletes_year' => 'integer', 'declared_athletes_count' => 'integer',
            'social_links' => 'array',
            'bank_codes' => 'array',
            'is_olympic' => 'boolean',
        ];
    }

    /**
     * @return HasMany<Athlete, $this>
     */
    public function athletes(): HasMany
    {
        return $this->hasMany(Athlete::class);
    }

    /**
     * @return HasMany<FederationActivity, $this>
     */
    public function activities(): HasMany
    {
        return $this->hasMany(FederationActivity::class);
    }

    /**
     * @return BelongsToMany<User, $this>
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->withTimestamps();
    }

    public function bankAccounts(): HasMany
    {
        return $this->hasMany(FederationBankAccount::class);
    }

    public function reports(): HasMany
    {
        return $this->hasMany(FederationReport::class);
    }

    public function competitions(): HasMany
    {
        return $this->hasMany(Competition::class);
    }

    public function documents(): MorphMany
    {
        return $this->morphMany(SportsDocument::class, 'documentable');
    }
}
