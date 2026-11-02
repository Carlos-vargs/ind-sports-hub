<?php

use App\Models\Athlete;
use App\Models\AthletePerformance;
use App\Models\AthleteSeason;
use App\Models\Federation;
use App\Models\SportsCategory;
use App\Models\User;
use App\Services\AnnualReportPdfCharts;
use App\Services\FederationAnnualReport;
use App\Services\FederationAnnualReportExport;
use Database\Seeders\UseCaseRoleSeeder;
use Illuminate\Support\Carbon;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\IOFactory;

beforeEach(function () {
    $this->seed(UseCaseRoleSeeder::class);
});

function exportReportUser(string $role, ?Federation $federation = null): User
{
    $user = User::factory()->create();
    $user->assignRole($role);
    if ($federation) {
        $user->federations()->attach($federation);
    }

    return $user;
}

test('annual excel exports all results as text and preserves missing values and currency totals', function () {
    $federation = Federation::factory()->create(['acronym' => 'FDA']);
    $athlete = Athlete::factory()->for($federation)->create();
    $category = SportsCategory::create(['federation_id' => $federation->id, 'name' => 'Juvenil', 'discipline' => 'Natación', 'sex' => 'female', 'category_key' => 'export-category']);
    AthleteSeason::create(['federation_id' => $federation->id, 'athlete_id' => $athlete->id, 'year' => 2024, 'status' => 'active', 'is_high_performance' => true, 'category_id' => $category->id, 'source' => 'import']);
    for ($index = 0; $index < 23; $index++) {
        AthletePerformance::create(['federation_id' => $federation->id, 'athlete_id' => $athlete->id, 'year' => 2024, 'category_id' => $category->id, 'achievements' => '=SUM(1,2)', 'results' => 'Resultado '.$index, 'gold_medals' => 1]);
    }
    AthletePerformance::create(['federation_id' => $federation->id, 'athlete_id' => $athlete->id, 'year' => 2023, 'achievements' => 'No exportar otro año']);
    $user = exportReportUser('Moderador de federación', $federation);
    $response = $this->actingAs($user)->get(route('federations.annual-report.excel', [$federation, 'year' => 2024]))
        ->assertOk()->assertHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    $path = tempnam(sys_get_temp_dir(), 'annual-export-test-');
    try {
        file_put_contents($path, $response->streamedContent());
        $book = IOFactory::load($path);
        expect($book->getSheetNames())->toBe(['Resumen', 'Categorías', 'Logros y resultados', 'Notas']);
        $summary = $book->getSheetByName('Resumen')->toArray(null, true, false);
        expect($summary[3][0])->toBe('Año 2024')->and($summary[2][0])->toBe($federation->name.' ('.$federation->acronym.')')
            ->and($summary[7][1])->toBe(1)->and($summary[21][1])->toBe('Sin información estructurada')
            ->and($summary[24][1])->toBe('0.00')->and($summary[25][1])->toBe('0.00');
        $results = $book->getSheetByName('Logros y resultados');
        expect($results->getHighestDataRow())->toBe(30)
            ->and($results->getCell('C8')->getValue())->toBe('=SUM(1,2)')
            ->and($results->getCell('C8')->getDataType())->toBe(DataType::TYPE_STRING)
            ->and($results->getCell('D30')->getValue())->toBe('Resultado 22')
            ->and($book->getSheetByName('Categorías')->getCell('D8')->getValue())->toBe('Femenino');
        $book->disconnectWorksheets();
    } finally {
        unlink($path);
    }
    $this->get(route('federations.annual-report.pdf', [$federation, 'year' => 2024]))->assertOk()->assertHeader('Content-Type', 'application/pdf');
    $report = app(FederationAnnualReport::class)->build($federation, 2024);
    $html = view('federations.annual-report', ['federation' => $federation, 'report' => $report, 'summary' => app(FederationAnnualReportExport::class)->summary($report), 'charts' => app(AnnualReportPdfCharts::class)->build($report), 'notes' => [], 'legacy' => [], 'logo' => ''])->render();
    expect($html)->toContain('Resultado 22', 'data:image/svg+xml;base64,', '01 · Atletas y categorías', '02 · Logros y resultados', '03 · Indicadores federativos', '04 · Presupuesto', 'Página')->not->toContain('No exportar otro año');
    $summary = app(FederationAnnualReportExport::class)->summary($report);
    foreach ([...array_slice($summary, 0, 7), ...array_slice($summary, 12)] as [$label]) {
        expect($html)->toContain(e($label));
    }
});

test('annual exports authorize the federation and validate the year', function (string $format) {
    $own = Federation::factory()->create();
    $other = Federation::factory()->create();
    $endpoint = 'federations.annual-report.'.$format;
    $this->get(route($endpoint, $own))->assertRedirect(route('login'));
    $this->actingAs(exportReportUser('Moderador de federación', $own))->get(route($endpoint, $other))->assertForbidden();
    $this->get(route($endpoint, [$own, 'year' => 2101]))->assertSessionHasErrors('year');
    $institutional = User::factory()->create();
    $institutional->givePermissionTo(['federations.view', 'reports.view-all']);
    $this->actingAs($institutional)->get(route($endpoint, [$own, 'year' => 2024]))->assertOk();
})->with(['excel', 'pdf']);

test('institutional report list filters federations while federation users retain their scope', function () {
    $first = Federation::factory()->create();
    $second = Federation::factory()->create();
    $this->actingAs(exportReportUser('Administrador'))->get(route('reports.index', ['year' => 2024, 'federation_id' => $second->id]))->assertInertia(fn ($page) => $page
        ->where('canFilterFederation', true)->where('selectedFederationId', $second->id)->where('year', 2024)
        ->has('federationOptions', 2)->has('federations', 1)->where('federations.0.id', $second->id));
    $this->get(route('reports.index'))->assertInertia(fn ($page) => $page->has('federations', 2)->where('selectedFederationId', null));
    $this->actingAs(exportReportUser('Encargado de federación', $first))->get(route('reports.index', ['federation_id' => $second->id]))->assertInertia(fn ($page) => $page
        ->where('canFilterFederation', false)->has('federationOptions', 0)->has('federations', 1)->where('federations.0.id', $first->id));
});

test('annual report pages and downloads reject years beyond the current year', function () {
    $this->travelTo(Carbon::parse('2031-10-04 12:00:00'));
    $federation = Federation::factory()->create();
    $this->actingAs(exportReportUser('Moderador de federación', $federation));
    $this->get(route('reports.index'))
        ->assertInertia(fn ($page) => $page->where('currentYear', 2031)->where('year', 2031));
    $this->get(route('federations.annual-report', $federation))
        ->assertInertia(fn ($page) => $page->where('currentYear', 2031)->where('report.year', 2031));
    $this->get(route('reports.index', ['year' => 2030]))
        ->assertInertia(fn ($page) => $page->where('year', 2030));
    $this->get(route('federations.annual-report', [$federation, 'year' => 2030]))
        ->assertInertia(fn ($page) => $page->where('report.year', 2030));
    foreach ([route('reports.index'), route('federations.annual-report', $federation),
        route('federations.annual-report.excel', $federation), route('federations.annual-report.pdf', $federation)] as $url) {
        foreach ([2020, 2032] as $year) {
            $this->from(route('reports.index'))->get($url.'?year='.$year)
                ->assertRedirect(route('reports.index'))->assertSessionHasErrors('year');
        }
    }
    $this->travelBack();
});

test('annual pdf explains empty history without artificial charts', function () {
    $federation = Federation::factory()->create();
    $report = app(FederationAnnualReport::class)->build($federation, 2024);
    $export = app(FederationAnnualReportExport::class);
    $html = view('federations.annual-report', [
        'federation' => $federation, 'report' => $report,
        'summary' => $export->summary($report), 'notes' => $export->notes($report), 'legacy' => [],
        'brandImages' => [], 'charts' => app(AnnualReportPdfCharts::class)->build($report),
    ])->render();
    expect($html)->toContain('No hay expedientes de atletas registrados', 'No hay medallas registradas', 'no certifican ausencia de actividad', 'Sin información estructurada')
        ->not->toContain('data:image/svg+xml;base64,');
    $this->actingAs(exportReportUser('Moderador de federación', $federation))
        ->get(route('federations.annual-report.pdf', [$federation, 'year' => 2024]))
        ->assertOk()->assertHeader('Content-Type', 'application/pdf');
});
