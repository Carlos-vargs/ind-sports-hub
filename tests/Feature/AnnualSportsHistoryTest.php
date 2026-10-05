<?php

use App\Models\Athlete;
use App\Models\AthleteSeason;
use App\Models\Federation;
use App\Models\SportsCategory;
use App\Models\SportsHistoryImport;
use App\Models\User;
use App\Services\FederationAnnualReport;
use App\Services\SportsHistoryExcel;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use Spatie\Permission\Models\Permission;

function annualUser(Federation $federation, array $permissions = ['federations.view', 'sports-history.import']): User
{
    $user = User::factory()->create();
    $user->givePermissionTo(array_map(fn ($name) => Permission::findOrCreate($name), $permissions));
    $user->federations()->attach($federation);

    return $user;
}

function historicalRow(array $override = []): array
{
    return [...array_fill_keys(SportsHistoryExcel::HEADERS, null),
        'referencia_registro' => 'REF-DEMO-01', 'anio' => (string) (now()->year - 1),
        'clave_atleta' => 'DEMO-01', 'nombres' => 'Atleta', 'apellidos' => 'Ficticio',
        'disciplina' => 'Natación', 'categoria' => 'Juvenil', 'estado' => 'active', 'alto_rendimiento' => 'si',
        'logros' => 'Campeonato ficticio', 'resultados' => 'Primer lugar', 'oro' => '1', 'plata' => '0', 'bronce' => '0', ...$override];
}

function historicalFile(Federation $federation, array $rows, array $indicators = []): UploadedFile
{
    $excel = app(SportsHistoryExcel::class);
    $book = $excel->template($federation);
    foreach ($rows as $index => $row) {
        foreach (SportsHistoryExcel::HEADERS as $column => $header) {
            $book->getSheetByName('Historial')->setCellValueExplicit([$column + 1, $index + 2], (string) ($row[$header] ?? ''), DataType::TYPE_STRING);
        }
    }
    foreach ($indicators as $index => $row) {
        $book->getSheetByName('Indicadores')->fromArray(array_map(fn ($header) => $row[$header] ?? null, SportsHistoryExcel::INDICATORS), null, 'A'.($index + 2));
    }
    $path = tempnam(sys_get_temp_dir(), 'ind-test-xlsx-');
    $excel->write($book, $path);

    return new UploadedFile($path, 'historial.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', null, true);
}

function historicalPreview(Federation $federation, User $user, array $rows): SportsHistoryImport
{
    $raw = array_map(fn ($row, $index) => ['sheet' => 'Historial', 'row' => $index + 2, 'values' => $row, 'formula' => false], $rows, array_keys($rows));

    return SportsHistoryImport::create(['id' => (string) Str::uuid(), 'federation_id' => $federation->id, 'uploaded_by' => $user->id,
        'filename' => 'historial.xlsx', 'payload' => app(SportsHistoryExcel::class)->validateRows($raw, $federation), 'expires_at' => now()->addHour()]);
}

test('xlsx template and preview create no sports records until explicit confirmation', function () {
    $federation = Federation::factory()->create();
    $user = annualUser($federation);
    $this->actingAs($user)->get(route('federations.history.template', $federation))->assertOk()->assertDownload('historial-'.$federation->acronym.'.xlsx');
    $file = historicalFile($federation, [historicalRow(), historicalRow(['referencia_registro' => 'REF-DEMO-02', 'logros' => 'Otro logro', 'oro' => '0', 'plata' => '1'])]);
    $this->post(route('federations.history.preview', $federation), ['file' => $file])->assertSessionHasNoErrors()->assertRedirect();
    $import = SportsHistoryImport::firstOrFail();
    expect($import->payload['errors'])->toBe(0)->and(Athlete::count())->toBe(0);
    $this->get(route('federations.history.show', [$federation, $import]))->assertInertia(fn ($page) => $page->where('import.payload.insert', 2));
    $this->post(route('federations.history.confirm', [$federation, $import]))->assertSessionHasNoErrors();
    expect(Athlete::count())->toBe(1)->and(AthleteSeason::count())->toBe(1)
        ->and($federation->athletes()->first()->performances()->count())->toBe(2);
    $report = app(FederationAnnualReport::class)->build($federation, now()->year - 1);
    expect($report['reported_athletes_count'])->toBe(1)->and($report['high_performance_athletes_count'])->toBe(1)
        ->and($report['medals']['gold_medals'])->toBe(1)->and($report['medals']['silver_medals'])->toBe(1)
        ->and($report['medals']['total'])->toBe(2)->and($report['achievements'])->toHaveCount(2);
    // Replay of the same confirmation and reupload both preserve one set of records.
    $this->post(route('federations.history.confirm', [$federation, $import]))->assertSessionHasNoErrors();
    $again = historicalPreview($federation, $user, [historicalRow()]);
    expect($again->payload['skip'])->toBe(1);
    app(SportsHistoryExcel::class)->confirm($again, $federation);
    expect($federation->athletes()->first()->performances()->count())->toBe(2);
    expect(app(FederationAnnualReport::class)->build($federation, now()->year)['reported_athletes_count'])->toBe(0);
    @unlink($file->getRealPath());
});

test('excel rejects row errors duplicates conflicting annual states and other federation ids atomically', function () {
    $federation = Federation::factory()->create();
    $user = annualUser($federation);
    $other = Athlete::factory()->create();
    $rows = [historicalRow(), historicalRow(['referencia_registro' => 'REF-DEMO-02', 'estado' => 'inactive', 'oro' => '-1']),
        historicalRow(['referencia_registro' => 'REF-DEMO-01', 'atleta_id' => (string) $other->id])];
    $import = historicalPreview($federation, $user, $rows);
    expect($import->payload['errors'])->toBe(2);
    $this->actingAs($user)->post(route('federations.history.confirm', [$federation, $import]))->assertSessionHasErrors('import');
    expect($federation->athletes()->count())->toBe(0)->and($import->refresh()->status)->toBe('preview');
});

test('same athlete result with a different reference and ambiguous names cannot be imported twice', function () {
    $federation = Federation::factory()->create();
    $user = annualUser($federation);
    $first = historicalPreview($federation, $user, [historicalRow()]);
    app(SportsHistoryExcel::class)->confirm($first, $federation);
    $duplicate = historicalPreview($federation, $user, [historicalRow(['referencia_registro' => 'OTHER-REF'])]);
    expect($duplicate->payload['errors'])->toBe(1);
    $ambiguous = historicalPreview($federation, $user, [historicalRow(['clave_atleta' => 'OTHER-PERSON', 'referencia_registro' => 'NEW-REF'])]);
    expect($ambiguous->payload['errors'])->toBe(1);
    $changed = historicalPreview($federation, $user, [historicalRow(['oro' => '2'])]);
    expect($changed->payload['errors'])->toBe(1);
});

test('preview is scoped by owner federation expiry and permission with revalidation at confirmation', function () {
    $federation = Federation::factory()->create();
    $user = annualUser($federation);
    $import = historicalPreview($federation, $user, [historicalRow()]);
    $this->get(route('federations.history.show', [$federation, $import]))->assertRedirect('/login');
    $this->actingAs(annualUser($federation))->get(route('federations.history.show', [$federation, $import]))->assertNotFound();
    $other = Federation::factory()->create();
    $user->federations()->attach($other);
    $this->actingAs($user)->get(route('federations.history.show', [$other, $import]))->assertNotFound();
    $outside = annualUser($other);
    $this->actingAs($outside)->get(route('federations.history.template', $federation))->assertForbidden();
    $import->update(['expires_at' => now()->subMinute()]);
    $this->actingAs($user)->post(route('federations.history.confirm', [$federation, $import]))->assertSessionHasErrors('import');
    $import->update(['expires_at' => now()->addHour()]);
    // A conflicting athlete added after preview makes the whole import fail.
    Athlete::factory()->for($federation)->create(['first_name' => 'Atleta', 'last_name' => 'Ficticio']);
    $this->post(route('federations.history.confirm', [$federation, $import]))->assertSessionHasErrors('import');
    expect(AthleteSeason::count())->toBe(0);
});

test('invalid workbook owner formulas and future years are rejected', function () {
    $federation = Federation::factory()->create();
    $user = annualUser($federation);
    $file = historicalFile(Federation::factory()->create(), [historicalRow()]);
    $this->actingAs($user)->post(route('federations.history.preview', $federation), ['file' => $file])->assertSessionHasErrors('file');
    $future = historicalPreview($federation, $user, [historicalRow(['anio' => (string) now()->year])]);
    expect($future->payload['errors'])->toBe(1);
    $raw = [['sheet' => 'Historial', 'row' => 2, 'values' => historicalRow(), 'formula' => true]];
    expect(app(SportsHistoryExcel::class)->validateRows($raw, $federation)['errors'])->toBe(1);
    @unlink($file->getRealPath());
    $excel = app(SportsHistoryExcel::class);
    $book = $excel->template($federation);
    $book->getSheetByName('Historial')->fromArray(array_values(historicalRow()), null, 'A2');
    $book->getSheetByName('Historial')->setCellValue('Q2', '=1+1');
    $path = tempnam(sys_get_temp_dir(), 'ind-formula-');
    try {
        $excel->write($book, $path);
        $preview = $excel->read($path, $federation);
        expect($preview['errors'])->toBe(1)
            ->and($preview['rows'][0]['errors'])->toContain('No se admiten fórmulas. Reemplázalas por valores.');
    } finally {
        @unlink($path);
    }
});

test('report uses period state and structured medals rather than legacy totals or current athlete status', function () {
    $federation = Federation::factory()->create();
    $athlete = Athlete::factory()->for($federation)->create(['status' => 'inactive', 'is_high_performance' => false]);
    $athlete->seasons()->create(['federation_id' => $federation->id, 'year' => now()->year - 1, 'status' => 'active', 'is_high_performance' => true]);
    $athlete->seasons()->create(['federation_id' => $federation->id, 'year' => now()->year, 'status' => 'inactive', 'is_high_performance' => false]);
    $athlete->performances()->create(['federation_id' => $federation->id, 'year' => now()->year - 1, 'achievements' => 'Logro anterior', 'gold_medals' => 2, 'silver_medals' => 1, 'bronze_medals' => 0]);
    $federation->reports()->create(['year' => now()->year - 1, 'reported_athletes_count' => 999, 'high_performance_athletes_count' => 999, 'medals' => '999', 'budget' => 'No convertir']);
    $previous = app(FederationAnnualReport::class)->build($federation, now()->year - 1);
    $current = app(FederationAnnualReport::class)->build($federation, now()->year);
    expect($previous['reported_athletes_count'])->toBe(1)->and($previous['active_athletes_count'])->toBe(1)
        ->and($previous['high_performance_athletes_count'])->toBe(1)->and($previous['medals']['total'])->toBe(3)
        ->and($current['inactive_athletes_count'])->toBe(1)->and($current['high_performance_athletes_count'])->toBe(0)
        ->and($previous['accepted_budget'])->toBe('0.00');
});

test('structured categories and annual snapshots validate federation and preserve past years', function () {
    $federation = Federation::factory()->create();
    $user = annualUser($federation, ['athletes.create', 'athletes.update']);
    $this->actingAs($user)->post(route('federations.categories.store', $federation), ['name' => 'Juvenil', 'discipline' => 'Natación', 'min_age' => 14, 'max_age' => 18])->assertSessionHasNoErrors();
    $category = SportsCategory::firstOrFail();
    $data = ['first_name' => 'Nueva', 'last_name' => 'Atleta', 'discipline' => 'Natación', 'category_id' => $category->id, 'status' => 'active', 'is_high_performance' => true];
    $this->post(route('federations.athletes.store', $federation), $data)->assertSessionHasNoErrors();
    $athlete = $federation->athletes()->firstOrFail();
    expect($athlete->category_id)->toBe($category->id)->and($athlete->category)->toBe('Juvenil')->and($athlete->seasons()->first()->is_high_performance)->toBeTrue();
    $this->post(route('federations.athletes.seasons.store', [$federation, $athlete]), ['year' => now()->year - 1, 'status' => 'inactive', 'is_high_performance' => false, 'category_id' => $category->id])->assertSessionHasNoErrors();
    expect($athlete->refresh()->status)->toBe('active')->and($athlete->seasons()->count())->toBe(2);
    $wrong = SportsCategory::create(['federation_id' => Federation::factory()->create()->id, 'name' => 'Otra', 'discipline' => 'Natación', 'category_key' => 'wrong']);
    $this->patch(route('federations.athletes.update', [$federation, $athlete]), [...$data, 'category_id' => $wrong->id])->assertSessionHasErrors('category_id');
});

test('federation form rejects duplicate manual indicators and legacy reports remain read only', function () {
    $federation = Federation::factory()->create();
    $user = annualUser($federation, ['federations.view', 'federations.update']);
    $federation->reports()->create(['year' => now()->year - 1, 'medals' => 'Registro legado', 'reported_athletes_count' => 22]);
    $this->actingAs($user)->patch(route('federations.update', $federation), ['name' => $federation->name, 'acronym' => $federation->acronym, 'headquarters' => $federation->headquarters, 'description' => $federation->description, 'report' => ['year' => now()->year, 'reported_athletes_count' => 30]])->assertSessionHasErrors('report');
    expect($federation->reports()->count())->toBe(1);
    $this->get(route('federations.annual-report', [$federation, 'year' => now()->year - 1]))->assertOk()->assertInertia(fn ($page) => $page->where('report.legacy.medals', 'Registro legado')->where('report.reported_athletes_count', 0));
    $this->actingAs(annualUser(Federation::factory()->create()))->get(route('federations.annual-report', $federation))->assertForbidden();
});

test('indicator sheet imports history without duplicate athletes totals and rejects replay differences', function () {
    $federation = Federation::factory()->create();
    $user = annualUser($federation);
    $indicator = ['anio' => now()->year - 1, 'selecciones_nacionales' => 2, 'eventos_nacionales' => 4, 'eventos_internacionales' => 1, 'ranking_nacional' => 'Primero'];
    $file = historicalFile($federation, [historicalRow()], [$indicator]);
    $this->actingAs($user)->post(route('federations.history.preview', $federation), ['file' => $file])->assertSessionHasNoErrors();
    $import = SportsHistoryImport::firstOrFail();
    $this->post(route('federations.history.confirm', [$federation, $import]))->assertSessionHasNoErrors();
    $report = app(FederationAnnualReport::class)->build($federation, now()->year - 1);
    expect($report['national_teams_count'])->toBe(2)->and($report['national_events_count'])->toBe(4)
        ->and($report['reported_athletes_count'])->toBe(1)->and($federation->reports()->first()->reported_athletes_count)->toBeNull();
    $payload = app(SportsHistoryExcel::class)->read($file->getRealPath(), $federation);
    expect($payload['skip'])->toBe(2)->and($payload['errors'])->toBe(0);
    @unlink($file->getRealPath());
});

test('structured medals and results entered operationally feed the same annual report as imports', function () {
    $federation = Federation::factory()->create();
    $user = annualUser($federation, ['athletes.create', 'athletes.update']);
    $this->actingAs($user)->post(route('federations.athletes.store', $federation), ['first_name' => 'Nueva', 'last_name' => 'Ficticia', 'discipline' => 'Natación', 'status' => 'active', 'is_high_performance' => true])->assertSessionHasNoErrors();
    $athlete = $federation->athletes()->firstOrFail();
    $this->post(route('federations.athletes.performances.store', [$federation, $athlete]), ['year' => now()->year, 'results' => 'Finalista', 'gold_medals' => 0, 'silver_medals' => 1, 'bronze_medals' => 2])->assertSessionHasNoErrors();
    $report = app(FederationAnnualReport::class)->build($federation, now()->year);
    expect($report['medals']['total'])->toBe(3)->and($report['reported_athletes_count'])->toBe(1)
        ->and($report['high_performance_athletes_count'])->toBe(1)->and($report['achievements'][0]['results'])->toBe('Finalista');
    $this->post(route('federations.athletes.performances.store', [$federation, $athlete]), ['year' => now()->year, 'gold_medals' => -1])->assertSessionHasErrors('gold_medals');
});
