<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Support\Carbon;

#[Fillable(['is_simulated', 'federation_id', 'title', 'scheduled_on', 'types', 'planning_notes', 'change_reason', 'results', 'attendance', 'executed_amount', 'referee_payment', 'recorded_by', 'calendar_year', 'ends_on', 'date_precision', 'activity_kind', 'status', 'scope', 'venue', 'location', 'organizer', 'category_notes', 'expected_athletes', 'expected_staff'])]
class Competition extends Model
{
    public const TERRITORIAL_TYPES = ['municipal' => 'Municipal', 'departmental' => 'Departamental', 'regional' => 'Regional', 'national' => 'Nacional', 'international' => 'Internacional'];

    public const TYPES = [...self::TERRITORIAL_TYPES, 'open' => 'Abierto', 'qualifier' => 'Clasificatorio', 'official' => 'Oficial'];

    public function typeCodes(): array
    {
        return array_values(array_unique([...($this->types ?? []), ...(isset(self::TERRITORIAL_TYPES[$this->scope]) ? [$this->scope] : [])]));
    }

    protected function casts(): array
    {
        return ['is_simulated' => 'boolean', 'scheduled_on' => 'date:Y-m-d', 'ends_on' => 'date:Y-m-d', 'calendar_year' => 'integer', 'types' => 'array', 'attendance' => 'integer'];
    }

    public const STATUSES = ['pending' => 'Pendiente', 'planned' => 'Planificado', 'completed' => 'Realizado', 'suspended' => 'Suspendido', 'cancelled' => 'Cancelado'];

    public const KINDS = ['competition' => 'Competencia', 'meeting' => 'Reunión', 'training' => 'Entrenamiento', 'exam' => 'Examen', 'other' => 'Otra actividad'];

    protected static function booted(): void
    {
        static::saving(function (self $competition) {
            if ($competition->scheduled_on) {
                $competition->calendar_year = $competition->scheduled_on->year;
                $competition->ends_on ??= $competition->scheduled_on;
            }
        });
    }

    public function scopeInPeriod($query, int $year, ?int $month = null)
    {
        $start = $month ? sprintf('%04d-%02d-01', $year, $month) : sprintf('%04d-01-01', $year);
        $end = $month ? Carbon::parse($start)->endOfMonth()->toDateString() : sprintf('%04d-12-31', $year);

        return $query->inDateRange($start, $end);
    }

    public function scopeInDateRange($query, string $from, string $to)
    {
        return $query->where(fn ($q) => $q
            ->where(fn ($dated) => $dated->where('scheduled_on', '<=', $to)->whereRaw('COALESCE(ends_on, scheduled_on) >= ?', [$from]))
            ->orWhere(fn ($pending) => $pending->whereNull('scheduled_on')->whereBetween('calendar_year', [(int) substr($from, 0, 4), (int) substr($to, 0, 4)])));
    }

    public function scopeTitleContains($query, ?string $name)
    {
        $name = trim($name ?? '');
        if ($name === '') {
            return $query;
        }
        $literal = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower($name));

        return $query->whereRaw("LOWER(title) LIKE ? ESCAPE '!'", ['%'.$literal.'%']);
    }

    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(SportsCategory::class, 'competition_sports_category');
    }

    public function getOrganizerAttribute(?string $value): ?string
    {
        return filled($value) ? $value : $this->federation?->acronym;
    }

    public function participants(): HasMany
    {
        return $this->hasMany(CompetitionParticipant::class);
    }

    public function trials(): HasMany
    {
        return $this->hasMany(CompetitionTrial::class);
    }

    public function expenses(): HasMany
    {
        return $this->hasMany(CompetitionExpense::class);
    }

    public function changes(): HasMany
    {
        return $this->hasMany(CompetitionChange::class);
    }

    public function federation(): BelongsTo
    {
        return $this->belongsTo(Federation::class);
    }

    public function documents(): MorphMany
    {
        return $this->morphMany(SportsDocument::class, 'documentable');
    }
}
