<?php

namespace App\Services;

use App\Enums\NicaraguaDepartment;
use App\Models\Athlete;
use App\Models\AthletePerformance;
use App\Models\AthleteSeason;
use App\Models\Competition;
use App\Models\CompetitionExpense;
use App\Models\Federation;
use App\Models\FederationSourceRecord;
use App\Models\NationalTeam;
use App\Models\NationalTeamMembership;
use App\Models\SportsCategory;
use App\Models\SportsModality;
use App\Support\DateLimits;
use App\Support\MoneyRules;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class FederationDatasetImport
{
    private const MODELS = [
        'federations' => Federation::class, 'categories' => SportsCategory::class, 'modalities' => SportsModality::class,
        'athletes' => Athlete::class, 'seasons' => AthleteSeason::class, 'teams' => NationalTeam::class,
        'memberships' => NationalTeamMembership::class, 'competitions' => Competition::class,
        'performances' => AthletePerformance::class, 'expenses' => CompetitionExpense::class,
    ];

    private const REFERENCES = [
        'federation' => ['federations', 'federation_id'], 'category' => ['categories', 'category_id'],
        'athlete' => ['athletes', 'athlete_id'], 'team' => ['teams', 'national_team_id'],
        'competition' => ['competitions', 'competition_id'], 'modality' => ['modalities', 'modality_id'],
    ];

    public function read(string $path): array
    {
        if (! is_file($path) || filesize($path) > 10 * 1024 * 1024) {
            throw ValidationException::withMessages(['dataset' => 'El conjunto privado no existe o excede 10 MB.']);
        }
        try {
            return json_decode(file_get_contents($path), true, 512, JSON_THROW_ON_ERROR);
        } catch (\Throwable $e) {
            throw ValidationException::withMessages(['dataset' => 'El archivo debe contener un objeto JSON válido.']);
        }
    }

    public function run(array $dataset, bool $dryRun = false): array
    {
        $this->validate($dataset);
        $work = function () use ($dataset, $dryRun) {
            $source = $dataset['source'];
            $maps = [];
            $report = ['dry_run' => $dryRun, 'created' => 0, 'omitted' => 0, 'pending' => 0, 'counts' => [], 'issues' => $dataset['issues'] ?? []];
            foreach (self::MODELS as $section => $modelClass) {
                $report['counts'][$section] = ['created' => 0, 'omitted' => 0, 'pending' => 0];
                foreach ($dataset[$section] ?? [] as $row) {
                    $key = $row['key'];
                    $fingerprint = hash('sha256', json_encode($row['data'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
                    $ledger = FederationSourceRecord::where('source', $source)->where('external_key', $key)->first();
                    if ($ledger) {
                        $model = $modelClass::find($ledger->model_id);
                        if ($ledger->model_type !== $modelClass || ! $model || $ledger->fingerprint !== $fingerprint) {
                            $this->pending($report, $section, $key, 'La fuente cambió o el registro ya no corresponde. Requiere conciliación explícita.');
                            $maps[$section][$key] = null;

                            continue;
                        }
                        $maps[$section][$key] = $model;
                        $report['omitted']++;
                        $report['counts'][$section]['omitted']++;

                        continue;
                    }
                    $data = $row['data'];
                    $refs = [];
                    $blocked = false;
                    foreach (self::REFERENCES as $reference => [$target, $field]) {
                        if (! array_key_exists($reference, $data)) {
                            continue;
                        }
                        $referenceKey = $data[$reference];
                        unset($data[$reference]);
                        if ($referenceKey === null) {
                            $data[$field] = null;

                            continue;
                        }
                        $model = $maps[$target][$referenceKey] ?? null;
                        if (! $model) {
                            $blocked = true;
                            break;
                        }
                        $refs[$reference] = $model;
                        $data[$field] = $model->id;
                    }
                    if ($blocked) {
                        $this->pending($report, $section, $key, 'Una dependencia está pendiente de conciliación.');
                        $maps[$section][$key] = null;

                        continue;
                    }
                    $this->validateRelationships($data, $refs, $key);
                    if ($section === 'categories') {
                        $data['category_key'] = SportsCategory::key($data);
                    }
                    if ($section === 'athletes') {
                        $data['identification_type'] = filled($data['identity_number'] ?? null) ? 'identity' : null;
                        $data['category'] = ($refs['category'] ?? null)?->name;
                        $data['historical_key'] = $source.':'.$key;
                    }
                    if ($section === 'performances') {
                        $data['historical_reference'] = $source.':'.$key;
                    }
                    $existing = $this->existing($section, $data);
                    if ($section === 'athletes' && $existing) {
                        $this->pending($report, $section, $key, 'Hay un atleta existente con identificación o nombre coincidente. No se fusiona automáticamente.');
                        $maps[$section][$key] = null;

                        continue;
                    }
                    if ($section === 'seasons' && $existing) {
                        $this->pending($report, $section, $key, 'Ya hay una ficha anual fuera de esta carga; conservarla y conciliar.');
                        $maps[$section][$key] = null;

                        continue;
                    }
                    $model = $existing ?? new $modelClass($data);
                    if ($dryRun && ! $existing) {
                        $model->id = -(1 + $report['created']);
                    }
                    if (! $dryRun) {
                        if (! $existing) {
                            $model->save();
                            if ($model instanceof Competition) {
                                app(CompetitionRecords::class)->audit($model, null, 'activity-imported', null, $model->toArray(), $source);
                            }
                        }
                        FederationSourceRecord::create(['source' => $source, 'external_key' => $key, 'model_type' => $modelClass,
                            'model_id' => $model->id, 'fingerprint' => $fingerprint, 'provenance' => $row['provenance']]);
                    }
                    $maps[$section][$key] = $model;
                    $counter = $existing ? 'omitted' : 'created';
                    $report[$counter]++;
                    $report['counts'][$section][$counter]++;
                }
            }

            return $report;
        };

        // Preview never writes, even temporarily. The execution is one atomic transaction.
        return $dryRun ? $work() : DB::transaction($work);
    }

    private function existing(string $section, array $data)
    {
        return match ($section) {
            'federations' => Federation::where('acronym', $data['acronym'])->first(),
            'categories' => $this->existingCategory($data),
            'modalities' => SportsModality::where('federation_id', $data['federation_id'])->where('name', $data['name'])->first(),
            'athletes' => Athlete::where('federation_id', $data['federation_id'])->where(fn ($q) => $q
                ->where(fn ($names) => $names->where('first_name', $data['first_name'])->where('last_name', $data['last_name']))
                ->when(filled($data['identity_number'] ?? null), fn ($q) => $q->orWhere('identity_number', $data['identity_number'])))->first(),
            'seasons' => AthleteSeason::where(Arr::only($data, ['federation_id', 'athlete_id', 'year']))->first(),
            default => null,
        };
    }

    private function existingCategory(array $data): ?SportsCategory
    {
        return SportsCategory::findCatalogType($data['federation_id'], $data);
    }

    private function pending(array &$report, string $section, string $key, string $message): void
    {
        $report['pending']++;
        $report['counts'][$section]['pending']++;
        $report['issues'][] = ['key' => $key, 'issue' => $message];
    }

    private function validateRelationships(array $data, array $refs, string $key): void
    {
        $federationId = $data['federation_id'] ?? ($refs['team'] ?? null)?->federation_id;
        foreach (['category', 'athlete', 'modality'] as $name) {
            if (isset($refs[$name]) && $federationId !== null && $refs[$name]->federation_id !== $federationId) {
                throw ValidationException::withMessages(['dataset' => 'Relación entre federaciones distintas en '.$key]);
            }
        }
    }

    private function validate(array $dataset): void
    {
        Validator::make($dataset, ['source' => ['required', 'string', 'max:100', 'regex:/^[a-z0-9-]+$/'], 'year' => ['required', 'integer', 'in:2026', DateLimits::yearRange()]])->validate();
        $rules = $this->rules();
        $seen = [];
        foreach (self::MODELS as $section => $model) {
            foreach ($dataset[$section] ?? [] as $row) {
                Validator::make($row, ['key' => ['required', 'string', 'max:150'], 'data' => ['required', 'array:'.implode(',', array_keys($rules[$section]))],
                    'provenance' => ['required', 'array'], 'provenance.file' => ['required', 'string'], 'provenance.location' => ['required', 'string']])->validate();
                if (isset($seen[$row['key']])) {
                    throw ValidationException::withMessages(['dataset' => 'Clave de origen duplicada: '.$row['key']]);
                }
                $seen[$row['key']] = $section;
                Validator::make($row['data'], $rules[$section])->validate();
            }
        }
        foreach (self::MODELS as $section => $model) {
            foreach ($dataset[$section] ?? [] as $row) {
                foreach (self::REFERENCES as $field => [$target]) {
                    if (filled($row['data'][$field] ?? null) && ($seen[$row['data'][$field]] ?? null) !== $target) {
                        throw ValidationException::withMessages(['dataset' => 'Referencia inexistente o incorrecta en '.$row['key'].': '.$field]);
                    }
                }
            }
        }
        foreach (['participants', 'trials', 'entries', 'results'] as $section) {
            if (! empty($dataset[$section])) {
                throw ValidationException::withMessages(['dataset' => 'La carga documental conserva resultados como declaraciones; registre '.$section.' desde el evento tras confirmar sus relaciones.']);
            }
        }
    }

    private function rules(): array
    {
        $text = ['nullable', 'string', 'max:5000'];
        $name = ['required', 'string', 'max:255'];
        $ref = ['required', 'string'];
        $optional = ['nullable', 'string'];
        $count = ['nullable', 'integer', 'min:0', 'max:2147483647'];
        $year = ['required', 'integer', 'in:2026', DateLimits::yearRange()];

        return [
            'federations' => ['name' => $name, 'acronym' => $name, 'declared_athletes_count' => $count, 'declared_athletes_year' => $year],
            'categories' => ['federation' => $ref, 'name' => $name, 'discipline' => $name, 'sex' => ['nullable', Rule::in(['male', 'female', 'mixed'])], 'branch' => $optional, 'min_age' => $count, 'max_age' => $count],
            'modalities' => ['federation' => $ref, 'name' => $name],
            'athletes' => ['federation' => $ref, 'category' => $optional, 'first_name' => $name, 'last_name' => $name, 'discipline' => $name, 'birth_date' => ['nullable', 'date_format:Y-m-d', DateLimits::dateRule('birth')], 'sex' => ['nullable', Rule::in(['male', 'female', 'other'])], 'department' => ['nullable', Rule::enum(NicaraguaDepartment::class)], 'identity_number' => $optional, 'status' => ['required', Rule::in(['active', 'inactive'])], 'is_high_performance' => ['nullable', 'boolean']],
            'seasons' => ['federation' => $ref, 'athlete' => $ref, 'category' => $optional, 'year' => $year, 'status' => ['required', Rule::in(['active', 'inactive'])], 'is_high_performance' => ['nullable', 'boolean'], 'source' => ['required', 'in:import']],
            'teams' => ['federation' => $ref, 'category' => $optional, 'modality' => $optional, 'name' => $name, 'kind' => ['required', 'in:selection,preselection'], 'is_active' => ['required', 'boolean']],
            'memberships' => ['team' => $ref, 'athlete' => $ref, 'joined_on' => ['nullable', 'date_format:Y-m-d', DateLimits::dateRule()], 'left_on' => ['nullable', 'date_format:Y-m-d', DateLimits::dateRule(), 'after_or_equal:joined_on'], 'notes' => $text],
            'competitions' => ['federation' => $ref, 'title' => $name, 'calendar_year' => $year, 'scheduled_on' => ['nullable', 'required_unless:date_precision,unknown', 'date_format:Y-m-d', DateLimits::dateRule('planning'), 'after_or_equal:2026-01-01', 'before_or_equal:2026-12-31'], 'ends_on' => ['nullable', 'required_with:scheduled_on', 'date_format:Y-m-d', DateLimits::dateRule('planning'), 'after_or_equal:scheduled_on'], 'date_precision' => ['required', 'in:exact,tentative,unknown'], 'activity_kind' => ['required', Rule::in(array_keys(Competition::KINDS))], 'status' => ['required', Rule::in(array_keys(Competition::STATUSES))], 'scope' => ['nullable', 'in:municipal,departmental,regional,national,international'], 'venue' => $optional, 'location' => $optional, 'organizer' => $optional, 'category_notes' => $text, 'planning_notes' => $text, 'expected_athletes' => $count, 'expected_staff' => $count],
            'performances' => ['federation' => $ref, 'athlete' => $ref, 'category' => $optional, 'year' => $year, 'achievements' => $text, 'results' => $text, 'national_ranking' => $optional, 'international_ranking' => $optional, 'gold_medals' => $count, 'silver_medals' => $count, 'bronze_medals' => $count],
            'expenses' => ['competition' => $ref, 'concept' => $name, 'amount' => MoneyRules::amount(true), 'currency' => ['required', 'in:NIO,USD'], 'kind' => ['required', 'in:planned,executed'], 'notes' => $text],
        ];
    }
}
