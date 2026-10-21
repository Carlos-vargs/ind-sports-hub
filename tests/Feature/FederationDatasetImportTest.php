<?php

use App\Models\Athlete;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\FederationSourceRecord;
use App\Models\SportsCategory;
use App\Models\SportsCategoryBase;
use App\Services\CompetitionRecords;
use App\Services\FederationDatasetImport;
use App\Support\CategoryCatalog;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;

function fictionalFederationDataset(): array
{
    $row = fn ($key, $data) => ['key' => $key, 'data' => $data, 'provenance' => ['file' => 'ficticio.xlsx', 'location' => '2026!1']];

    return ['source' => 'fictional-2026', 'year' => 2026,
        'federations' => [$row('fed', ['name' => 'Federación ficticia', 'acronym' => 'FFF', 'declared_athletes_count' => 1500, 'declared_athletes_year' => 2026])],
        'categories' => [$row('category', ['federation' => 'fed', 'name' => 'Senior -67 kg', 'discipline' => 'Prueba', 'sex' => 'male'])],
        'athletes' => [$row('athlete', ['federation' => 'fed', 'category' => 'category', 'first_name' => 'Atleta', 'last_name' => 'Ficticio', 'discipline' => 'Prueba', 'birth_date' => '2005-12-22', 'sex' => 'male', 'status' => 'active', 'is_high_performance' => null])],
        'seasons' => [$row('season', ['federation' => 'fed', 'athlete' => 'athlete', 'category' => 'category', 'year' => 2026, 'status' => 'active', 'is_high_performance' => null, 'source' => 'import'])],
        'teams' => [$row('team', ['federation' => 'fed', 'category' => 'category', 'name' => 'Preselección ficticia', 'kind' => 'preselection', 'is_active' => true])],
        'memberships' => [$row('membership', ['team' => 'team', 'athlete' => 'athlete', 'notes' => 'Ingreso desconocido'])],
        'competitions' => [$row('calendar', ['federation' => 'fed', 'title' => 'Copa ficticia', 'calendar_year' => 2026, 'scheduled_on' => '2026-06-28', 'ends_on' => '2026-06-28', 'date_precision' => 'exact', 'activity_kind' => 'competition', 'status' => 'planned'])],
        'performances' => [$row('performance', ['federation' => 'fed', 'athlete' => 'athlete', 'category' => 'category', 'year' => 2026, 'achievements' => 'Plata declarada, prueba pendiente', 'silver_medals' => 1])],
        'expenses' => array_map(fn ($amount, $i) => $row('expense-'.$i, ['competition' => 'calendar', 'concept' => 'Concepto ficticio '.$i, 'amount' => $amount, 'currency' => 'NIO', 'kind' => 'executed']),
            ['30000.00', '30000.00', '10800.00', '2500.00', '8000.00', '5000.00', '2000.00', '1500.00', '2500.00'], range(1, 9)),
        'issues' => [['key' => 'calendar', 'issue' => 'Incidencia ficticia conservada']],
    ];
}

test('private dataset previews without writes and imports atomically with reproducible counts', function () {
    $import = app(FederationDatasetImport::class);
    $dataset = fictionalFederationDataset();
    $preview = $import->run($dataset, true);
    expect($preview['created'])->toBe(17)->and(Federation::count())->toBe(0)->and(FederationSourceRecord::count())->toBe(0);
    $report = $import->run($dataset);
    expect($report['created'])->toBe(17)->and($report['pending'])->toBe(0)->and($report['issues'])->toHaveCount(1);
    $event = Competition::firstOrFail();
    expect($event->expenses()->count())->toBe(9)
        ->and(app(CompetitionRecords::class)->expenseTotals($event)['executed_NIO'])->toBe('92300.00')
        ->and(Athlete::first()->is_high_performance)->toBeNull()
        ->and(Federation::first()->declared_athletes_count)->toBe(1500)
        ->and(Athlete::count())->toBe(1);
    $again = $import->run($dataset);
    expect($again['created'])->toBe(0)->and($again['omitted'])->toBe(17)->and(FederationSourceRecord::count())->toBe(17);
});

test('reimport preserves manual changes and source changes become pending', function () {
    $import = app(FederationDatasetImport::class);
    $dataset = fictionalFederationDataset();
    $import->run($dataset);
    Athlete::first()->update(['first_name' => 'Nombre corregido']);
    $import->run($dataset);
    expect(Athlete::first()->first_name)->toBe('Nombre corregido');
    $dataset['athletes'][0]['data']['first_name'] = 'Cambio en la fuente';
    $report = $import->run($dataset);
    expect($report['pending'])->toBeGreaterThan(0)->and(Athlete::count())->toBe(1)->and(Athlete::first()->first_name)->toBe('Nombre corregido');
});

test('name matches are held for reconciliation instead of merging athletes', function () {
    $federation = Federation::factory()->create(['acronym' => 'FFF']);
    Athlete::factory()->for($federation)->create(['first_name' => 'Atleta', 'last_name' => 'Ficticio']);
    $report = app(FederationDatasetImport::class)->run(fictionalFederationDataset());
    expect($report['pending'])->toBeGreaterThan(0)->and(Athlete::count())->toBe(1);
});

test('invalid cross federation relationships roll back earlier inserts', function () {
    $dataset = fictionalFederationDataset();
    $dataset['federations'][] = ['key' => 'other', 'data' => ['name' => 'Otra federación ficticia', 'acronym' => 'OTH', 'declared_athletes_year' => 2026], 'provenance' => ['file' => 'ficticio', 'location' => '2']];
    $dataset['teams'][0]['data']['federation'] = 'other';
    expect(fn () => app(FederationDatasetImport::class)->run($dataset))->toThrow(ValidationException::class);
    expect(Federation::count())->toBe(0)->and(Athlete::count())->toBe(0)->and(FederationSourceRecord::count())->toBe(0);
});

test('unknown dates remain pending and zero or missing execution is not invented', function () {
    $dataset = fictionalFederationDataset();
    $dataset['competitions'][0]['data']['scheduled_on'] = null;
    $dataset['competitions'][0]['data']['ends_on'] = null;
    $dataset['competitions'][0]['data']['date_precision'] = 'unknown';
    $dataset['expenses'] = [];
    app(FederationDatasetImport::class)->run($dataset);
    expect(Competition::first()->scheduled_on)->toBeNull()->and(Competition::first()->executed_amount)->toBeNull();
    $dataset['expenses'] = [['key' => 'invalid', 'data' => ['competition' => 'calendar', 'concept' => 'Inválido', 'amount' => '1e4', 'currency' => 'NIO', 'kind' => 'executed'], 'provenance' => ['file' => 'ficticio', 'location' => '3']]];
    expect(fn () => app(FederationDatasetImport::class)->run($dataset))->toThrow(ValidationException::class);
});

test('import resolves a manually registered catalog type without recreating it', function () {
    $federation = Federation::factory()->create(['acronym' => 'FFF']);
    $descriptor = CategoryCatalog::describe('Senior -67 kg', 'Prueba');
    $base = SportsCategoryBase::create(['federation_id' => $federation->id, 'name' => $descriptor['name'], 'discipline' => 'Prueba', 'catalog_key' => $descriptor['catalog_key']]);
    $type = SportsCategory::create(['federation_id' => $federation->id, 'base_id' => $base->id, 'name' => $base->name, 'discipline' => 'Prueba', 'sex' => 'male', 'category_key' => 'manual-catalog-key']);
    $import = app(FederationDatasetImport::class);
    $import->run(fictionalFederationDataset());
    $import->run(fictionalFederationDataset());
    expect(SportsCategory::count())->toBe(1)->and(SportsCategoryBase::count())->toBe(1)->and(Athlete::first()->category_id)->toBe($type->id)->and($type->fresh()->category_key)->toBe('manual-catalog-key');
});

test('documentary imports keep their year restriction and validate birth and membership windows', function () {
    $this->travelTo(Carbon::parse('2026-10-18 12:00:00'));
    foreach ([['athletes', 'birth_date', '1945-12-31'], ['athletes', 'birth_date', '2026-10-19'], ['memberships', 'joined_on', '2015-12-31'], ['memberships', 'left_on', '2027-01-01'], ['competitions', 'scheduled_on', '2027-01-01']] as [$section, $field, $value]) {
        $data = fictionalFederationDataset();
        $data[$section][0]['data'][$field] = $value;
        expect(fn () => app(FederationDatasetImport::class)->run($data, dryRun: true))->toThrow(ValidationException::class);
    }
    $this->travelBack();
});

test('documentary imports recognize identity numbers without changing the source contract', function () {
    $data = fictionalFederationDataset();
    $data['athletes'][0]['data']['identity_number'] = 'IMPORTADA-FICTICIA';
    app(FederationDatasetImport::class)->run($data);
    expect(Athlete::where('identity_number', 'IMPORTADA-FICTICIA')->firstOrFail()->identification_type)->toBe('identity');
});
