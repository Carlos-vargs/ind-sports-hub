<?php

use App\Models\Athlete;
use App\Models\Competition;
use App\Models\Federation;
use App\Services\FederationCalendarExport;
use App\Services\ReportBranding;
use Database\Seeders\UseCaseRoleSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\IOFactory;

beforeEach(function () {
    $this->seed(UseCaseRoleSeeder::class);
});

test('calendar exports every filtered row as literal text with authorized optional annexes', function () {
    $federation = Federation::factory()->create();
    $other = Federation::factory()->create();
    for ($i = 0; $i < 25; $i++) {
        Competition::create(['federation_id' => $federation->id, 'title' => '=SUM(1,2)', 'scheduled_on' => '2026-04-27', 'ends_on' => '2026-05-01', 'scope' => 'national']);
    }
    $unknown = Competition::create(['federation_id' => $federation->id, 'title' => 'Por confirmar ficticio', 'calendar_year' => 2026, 'date_precision' => 'unknown']);
    Competition::create(['federation_id' => $other->id, 'title' => 'Federación ajena', 'scheduled_on' => '2026-05-01']);
    Competition::create(['federation_id' => $federation->id, 'title' => 'Otro mes', 'scheduled_on' => '2026-09-01']);
    $athlete = Athlete::factory()->for($federation)->create(['identity_number' => 'privado-ficticio', 'birth_date' => '2005-12-22']);
    $unknown->participants()->create(['athlete_id' => $athlete->id, 'name' => 'Participante ficticio', 'role' => 'Atleta', 'status' => 'called']);
    $unknown->expenses()->create(['concept' => 'Gasto ficticio', 'amount' => '10.50', 'currency' => 'NIO', 'kind' => 'executed']);
    $this->actingAs(eventUser('Encargado de federación', $federation));
    $response = $this->get(route('federations.calendar.excel', [$federation, 'year' => 2026, 'month' => 5, 'include' => ['participants', 'results', 'expenses']]))->assertOk()->assertHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    $path = tempnam(sys_get_temp_dir(), 'calendar-test-');
    try {
        file_put_contents($path, $response->streamedContent());
        $book = IOFactory::load($path);
        $calendar = $book->getSheetByName('Calendario');
        expect($calendar->getHighestDataRow())->toBe(32)->and($calendar->getCell('A7')->getValue())->toBe('=SUM(1,2)')
            ->and($calendar->getCell('A7')->getDataType())->toBe(DataType::TYPE_STRING)
            ->and($calendar->getCell('A32')->getValue())->toBe('Por confirmar ficticio')
            ->and($calendar->getDrawingCollection())->toHaveCount(1);
        expect($book->getSheetNames())->toBe(['Calendario', 'Participantes', 'Resultados', 'Gastos', 'Financiación de gastos', 'Totales de gastos']);
        foreach ($book->getAllSheets() as $sheet) {
            $text = json_encode($sheet->toArray());
            expect($text)->not->toContain('privado-ficticio')->not->toContain('2005-12-22')->not->toContain('Federación ajena')->not->toContain('Otro mes');
        }
        $book->disconnectWorksheets();
    } finally {
        unlink($path);
    }
    $this->get(route('federations.calendar.pdf', [$federation, 'year' => 2026, 'month' => 5]))->assertOk()->assertHeader('Content-Type', 'application/pdf');
});

test('calendar federation logos appear in excel and pdf and absence is supported', function () {
    Storage::fake('public');
    $logo = UploadedFile::fake()->image('logo.png')->store('federations/logos', 'public');
    $federation = Federation::factory()->create(['logo_path' => $logo]);
    $report = app(FederationCalendarExport::class)->build($federation, '2026-01-01', '2026-12-31', []);
    $book = app(FederationCalendarExport::class)->excel($federation, $report);
    expect($book->getActiveSheet()->getDrawingCollection())->toHaveCount(2);
    $html = view('federations.calendar', ['federation' => $federation, 'report' => $report, 'brandImages' => app(ReportBranding::class)->images($federation)])->render();
    expect($html)->toContain('Logo de la federación')->toContain('Instituto Nicaragüense de Deportes');
    Storage::disk('public')->delete($logo);
    expect(app(ReportBranding::class)->images($federation))->toHaveCount(1);
});

test('calendar export permissions reject expenses and foreign federations', function (string $format) {
    $federation = Federation::factory()->create();
    $other = Federation::factory()->create();
    $route = 'federations.calendar.'.$format;
    $this->get(route($route, $federation))->assertRedirect('/login');
    $this->actingAs(eventUser('Moderador de federación', $federation));
    $this->get(route($route, $other))->assertForbidden();
    $this->get(route($route, [$federation, 'include' => ['expenses']]))->assertForbidden();
    $this->get(route($route, [$federation, 'include' => ['participants']]))->assertOk();
    $this->get(route($route, [$federation, 'year' => now()->year + 3]))->assertSessionHasErrors('year');
    $this->get(route($route, [$federation, 'include' => ['invalid']]))->assertSessionHasErrors('include.0');
})->with(['excel', 'pdf']);
