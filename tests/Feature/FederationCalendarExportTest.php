<?php

use App\Models\Athlete;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\SportsCategory;
use App\Models\SportsModality;
use App\Services\FederationCalendarExport;
use App\Services\ReportBranding;
use Database\Seeders\UseCaseRoleSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\IOFactory;

beforeEach(function () {
    $this->seed(UseCaseRoleSeeder::class);
});

test('calendar exports every filtered row as literal text without unrelated reports', function () {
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
    $response = $this->get(route('federations.calendar.excel', [$federation, 'year' => 2026, 'month' => 5]))->assertOk()->assertHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    $path = tempnam(sys_get_temp_dir(), 'calendar-test-');
    try {
        file_put_contents($path, $response->streamedContent());
        $book = IOFactory::load($path);
        $calendar = $book->getSheetByName('Calendario');
        expect($calendar->getHighestDataRow())->toBe(33)->and($calendar->getCell('A8')->getValue())->toBe('=SUM(1,2)')
            ->and($calendar->getCell('A8')->getDataType())->toBe(DataType::TYPE_STRING)
            ->and($calendar->getCell('A33')->getValue())->toBe('Por confirmar ficticio')
            ->and($calendar->getDrawingCollection())->toHaveCount(1);
        expect($book->getSheetNames())->toBe(['Calendario']);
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

test('calendar category descriptions support trial text without direct categories in both downloads', function (bool $direct, bool $trial, bool $withModality, string $expected) {
    $federation = Federation::factory()->create();
    $other = Federation::factory()->create();
    $event = Competition::create(['federation_id' => $federation->id, 'title' => 'Actividad ficticia', 'scheduled_on' => '2026-10-01', 'category_notes' => 'Detalle de respaldo']);
    $category = SportsCategory::create(['federation_id' => $federation->id, 'name' => 'Senior', 'discipline' => 'Karate', 'category_key' => 'senior']);
    $modality = SportsModality::create(['federation_id' => $federation->id, 'name' => 'Kumite']);
    if ($direct) {
        $event->categories()->attach($category);
    }
    if ($trial) {
        foreach (['Prueba A', 'Prueba B'] as $name) {
            $event->trials()->create(['name' => $name, 'participation_kind' => 'individual', 'category_id' => $category->id, 'modality_id' => $withModality ? $modality->id : null]);
        }
    }
    $this->actingAs(eventUser('Encargado de federación', $federation));
    $query = ['from' => '2026-01-01', 'to' => '2026-12-31'];
    $report = app(FederationCalendarExport::class)->build($federation, $query['from'], $query['to'], []);
    expect($report['sections'][0]['rows'][0][6])->toBe($expected);
    $html = view('federations.calendar', ['federation' => $federation, 'report' => $report, 'brandImages' => app(ReportBranding::class)->images($federation)])->render();
    expect($html)->toContain($expected);
    $pdf = $this->get(route('federations.calendar.pdf', [$federation, ...$query]))->assertOk()->assertHeader('Content-Type', 'application/pdf');
    expect($pdf->getContent())->toStartWith('%PDF-')->toContain('%%EOF');
    $excel = $this->get(route('federations.calendar.excel', [$federation, ...$query]))->assertOk()->assertHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    $path = tempnam(sys_get_temp_dir(), 'category-export-');
    try {
        file_put_contents($path, $excel->streamedContent());
        $book = IOFactory::load($path);
        expect($book->getSheetByName('Calendario')->getCell('G8')->getValue())->toBe($expected);
        $book->disconnectWorksheets();
    } finally {
        unlink($path);
    }
    foreach (['pdf', 'excel'] as $format) {
        $this->get(route('federations.calendar.'.$format, [$other, ...$query]))->assertForbidden();
    }
})->with([
    'only trial categories and modalities' => [false, true, true, 'Senior Kumite'],
    'no categories or trials' => [false, false, false, 'Detalle de respaldo'],
    'direct and repeated trial categories' => [true, true, false, 'Senior · Karate · Sin especificar'],
    'only direct categories' => [true, false, false, 'Senior · Karate · Sin especificar'],
]);

test('calendar columns match current activity fields in excel and pdf', function () {
    $federation = Federation::factory()->create();
    $notes = "=SUM(1,2)\n<b>Nota literal</b>\n".str_repeat('Notas extensas de planificación. ', 20);
    $event = Competition::create([
        'federation_id' => $federation->id, 'title' => 'Actividad actual', 'scheduled_on' => '2026-10-10',
        'status' => 'cancelled', 'activity_kind' => 'training', 'venue' => 'Polideportivo', 'location' => 'Managua',
        'types' => ['open', 'qualifier', 'official'], 'scope' => 'national', 'organizer' => 'Organizador legado',
        'planning_notes' => $notes, 'change_reason' => 'Cancelación registrada', 'category_notes' => 'Respaldo sin utilizar',
    ]);
    foreach ([['female', 'senior-f'], ['male', 'senior-m'], ['female', 'senior-f-duplicate']] as [$sex, $key]) {
        $category = SportsCategory::create(['federation_id' => $federation->id, 'category_key' => $key, 'name' => 'Senior', 'discipline' => 'Karate', 'type_label' => 'Principal', 'sex' => $sex, 'branch' => 'A', 'min_age' => 18, 'max_age' => 35]);
        $event->categories()->attach($category);
    }
    $this->actingAs(eventUser('Encargado de federación', $federation));
    $query = ['from' => '2026-01-01', 'to' => '2026-12-31'];
    $service = app(FederationCalendarExport::class);
    $report = $service->build($federation, $query['from'], $query['to'], []);
    $headers = ['Nombre de la actividad', 'Fecha', 'Estado de la actividad', 'Tipo de actividad', 'Sede', 'Lugar', 'Categorías y tipos', 'Tipos de competencia', 'Notas', 'Motivo del cambio'];
    $expected = ['Actividad actual', '10/10/2026', 'Cancelado', 'Entrenamiento', 'Polideportivo', 'Managua', "Senior · Karate · Principal · Femenino · A · 18–35 años\nSenior · Karate · Principal · Masculino · A · 18–35 años", 'Abierto · Clasificatorio · Oficial · Nacional', $notes, 'Cancelación registrada'];
    expect($report['sections'][0]['headers'])->toBe($headers)->and($report['sections'][0]['rows'][0])->toBe($expected);
    $html = view('federations.calendar', ['federation' => $federation, 'report' => $report, 'brandImages' => app(ReportBranding::class)->images($federation)])->render();
    preg_match_all('/<th(?:\s[^>]*)?>(.*?)<\/th>/s', $html, $matches);
    expect($matches[1])->toBe($headers);
    expect($html)->toContain('&lt;b&gt;Nota literal&lt;/b&gt;')->toContain('Cancelación registrada')->toContain('Ver detalle 1.')
        ->not->toContain('<b>Nota literal</b>')->not->toContain('Organizador legado')->not->toContain('Exacta')->not->toContain('Tentativa');
    $pdf = $this->get(route('federations.calendar.pdf', [$federation, ...$query]))->assertOk();
    expect($pdf->getContent())->toStartWith('%PDF-')->toContain('%%EOF');
    $excel = $this->get(route('federations.calendar.excel', [$federation, ...$query]))->assertOk();
    $path = tempnam(sys_get_temp_dir(), 'current-calendar-');
    try {
        file_put_contents($path, $excel->streamedContent());
        $book = IOFactory::load($path);
        $sheet = $book->getSheetByName('Calendario');
        expect($sheet->rangeToArray('A7:J7')[0])->toBe($headers)->and($sheet->rangeToArray('A8:J8')[0])->toBe($expected)
            ->and($sheet->getHighestColumn())->toBe('J')->and($sheet->getCell('I8')->getDataType())->toBe(DataType::TYPE_STRING)
            ->and($sheet->getStyle('I8')->getAlignment()->getWrapText())->toBeTrue()
            ->and($sheet->getColumnDimension('I')->getWidth())->toBeGreaterThan($sheet->getColumnDimension('C')->getWidth());
        $book->disconnectWorksheets();
    } finally {
        unlink($path);
    }
});

test('calendar has one date column without obsolete precision labels and preserves recorded ranges', function (string $precision, ?string $from, ?string $to, string $expected) {
    $federation = Federation::factory()->create();
    $event = Competition::create(['federation_id' => $federation->id, 'title' => 'Fechas históricas', 'calendar_year' => 2026, 'scheduled_on' => $from, 'ends_on' => $to, 'date_precision' => $precision]);
    $report = app(FederationCalendarExport::class)->build($federation, '2026-01-01', '2026-12-31', []);
    $row = array_combine($report['sections'][0]['headers'], $report['sections'][0]['rows'][0]);
    expect($row['Fecha'])->toBe($expected)->and($row['Notas'])->toBeNull()->and($row['Motivo del cambio'])->toBeNull()
        ->and($row['Categorías y tipos'])->toBeNull()->and($row['Tipos de competencia'])->toBeNull();
    expect($event->fresh()->date_precision)->toBe($precision);
})->with([
    ['exact', '2026-10-10', '2026-10-10', '10/10/2026'],
    ['tentative', '2026-10-10', '2026-10-12', '10/10/2026 – 12/10/2026'],
    ['exact', '2026-10-10', null, '10/10/2026'],
    ['unknown', null, null, 'Por confirmar'],
]);

test('calendar status filters pdf excel and all annexes for authorized federation staff', function () {
    $federation = Federation::factory()->create();
    $other = Federation::factory()->create();
    foreach (array_keys(Competition::STATUSES) as $status) {
        $event = Competition::create(['federation_id' => $federation->id, 'title' => 'Copa '.$status, 'scheduled_on' => '2026-06-15', 'status' => $status]);
        $event->participants()->create(['name' => 'Participante '.$status, 'role' => 'Atleta', 'status' => 'called']);
        Competition::create(['federation_id' => $federation->id, 'title' => 'Por confirmar '.$status, 'calendar_year' => 2026, 'status' => $status]);
    }
    Competition::create(['federation_id' => $other->id, 'title' => 'Ajena', 'scheduled_on' => '2026-06-15', 'status' => 'completed']);
    $this->actingAs(eventUser('Encargado de federación', $federation));
    foreach (array_keys(Competition::STATUSES) as $status) {
        $report = app(FederationCalendarExport::class)->build($federation, '2026-06-01', '2026-06-30', [], null, $status);
        $participants = app(FederationCalendarExport::class)->build($federation, '2026-06-01', '2026-06-30', ['participants'], null, $status);
        expect($report['sections'][0]['rows'])->toHaveCount(2)
            ->and(array_unique(array_column($report['sections'][0]['rows'], 2)))->toBe([Competition::STATUSES[$status]])
            ->and($participants['sections'][0]['rows'])->toHaveCount(1)
            ->and($participants['sections'][0]['rows'][0][0])->toBe('Copa '.$status);
    }
    $query = ['from' => '2026-06-01', 'to' => '2026-06-30', 'status' => 'completed', 'q' => 'Copa', 'include' => ['participants']];
    $pdf = $this->get(route('federations.calendar.pdf', [$federation, ...$query]))->assertOk();
    expect($pdf->getContent())->toStartWith('%PDF-')->toContain('%%EOF');
    $excel = $this->get(route('federations.calendar.excel', [$federation, ...$query]))->assertOk();
    $path = tempnam(sys_get_temp_dir(), 'status-calendar-');
    try {
        file_put_contents($path, $excel->streamedContent());
        $book = IOFactory::load($path);
        expect($book->getSheetNames())->toBe(['Participantes'])
            ->and($book->getSheetByName('Participantes')->getHighestDataRow())->toBe(8)
            ->and($book->getSheetByName('Participantes')->getCell('A8')->getValue())->toBe('Copa completed');
    } finally {
        unlink($path);
    }
    foreach (['pdf', 'excel'] as $format) {
        $this->get(route('federations.calendar.'.$format, [$federation, ...$query, 'status' => 'invented']))->assertSessionHasErrors('status');
        $this->get(route('federations.calendar.'.$format, [$other, ...$query]))->assertForbidden();
    }
});

test('report choices export only their own sheets titles filenames and pdf content without carrying previous choices', function () {
    $federation = Federation::factory()->create(['acronym' => 'DEMO']);
    $event = Competition::create(['federation_id' => $federation->id, 'title' => 'Actividad común', 'scheduled_on' => '2026-05-15']);
    $event->participants()->create(['name' => 'PARTICIPANTE_EXCLUSIVO', 'role' => 'Atleta', 'status' => 'called']);
    $entry = $event->trials()->create(['name' => 'PRUEBA_EXCLUSIVA', 'participation_kind' => 'individual'])->entries()->create(['name' => 'Equipo demo']);
    $entry->results()->create(['phase' => 'FASE_EXCLUSIVA', 'is_final' => false]);
    $event->expenses()->create(['concept' => 'GASTO_EXCLUSIVO', 'amount' => '12.50', 'currency' => 'NIO', 'kind' => 'executed']);
    $this->actingAs(eventUser('Encargado de federación', $federation));
    $export = app(FederationCalendarExport::class);
    foreach (['results', 'participants', 'expenses', 'results', 'calendar'] as $type) {
        $include = $type === 'calendar' ? [] : [$type];
        $title = FederationCalendarExport::TITLES[$type];
        $sheets = match ($type) {
            'calendar' => ['Calendario'], 'participants' => ['Participantes'], 'results' => ['Resultados'],
            'expenses' => ['Gastos', 'Financiación de gastos', 'Totales de gastos'],
        };
        $report = $export->build($federation, '2026-05-01', '2026-05-31', $include);
        expect(array_column($report['sections'], 'title'))->toBe($sheets);
        $html = view('federations.calendar', ['federation' => $federation, 'report' => $report, 'brandImages' => []])->render();
        expect($html)->toContain('<h1>'.$title.'</h1>')->toContain('DEMO · '.$title.' ');
        foreach (['participants' => 'PARTICIPANTE_EXCLUSIVO', 'results' => 'FASE_EXCLUSIVA', 'expenses' => 'GASTO_EXCLUSIVO'] as $owner => $marker) {
            if ($owner === $type) {
                expect($html)->toContain($marker);
            } else {
                expect($html)->not->toContain($marker);
            }
        }
        $prefix = $type === 'calendar' ? 'calendario' : Str::slug($title);
        $query = ['from' => '2026-05-01', 'to' => '2026-05-31', 'include' => $include];
        $response = $this->get(route('federations.calendar.excel', [$federation, ...$query]))->assertOk();
        expect($response->headers->get('Content-Disposition'))->toContain($prefix.'-demo-2026-05-01-a-2026-05-31.xlsx');
        $path = tempnam(sys_get_temp_dir(), 'individual-report-');
        try {
            file_put_contents($path, $response->streamedContent());
            $book = IOFactory::load($path);
            expect($book->getSheetNames())->toBe($sheets)->and($book->getProperties()->getTitle())->toContain($title);
            foreach ($book->getAllSheets() as $sheet) {
                expect($sheet->getCell('A2')->getValue())->toBe($title)->and($sheet->getFreezePane())->toBe('A8');
            }
            $book->disconnectWorksheets();
        } finally {
            unlink($path);
        }
        $pdf = $this->get(route('federations.calendar.pdf', [$federation, ...$query]))->assertOk()->assertHeader('Content-Type', 'application/pdf');
        expect($pdf->headers->get('Content-Disposition'))->toContain($prefix.'-demo-2026-05-01-a-2026-05-31.pdf');
        expect($pdf->getContent())->toStartWith('%PDF-');
    }
});

test('empty individual reports retain only selected sections and reject combined requests', function (string $format) {
    $federation = Federation::factory()->create();
    $this->actingAs(eventUser('Encargado de federación', $federation));
    foreach (['calendar', 'participants', 'results', 'expenses'] as $type) {
        $include = $type === 'calendar' ? [] : [$type];
        $report = app(FederationCalendarExport::class)->build($federation, '2026-01-01', '2026-12-31', $include);
        expect($report['sections'][0]['rows'])->toBe([])->and($report['title'])->toBe(FederationCalendarExport::TITLES[$type]);
        $this->get(route('federations.calendar.'.$format, [$federation, 'include' => $include]))->assertOk();
    }
    $this->get(route('federations.calendar.'.$format, [$federation, 'include' => ['participants', 'results']]))->assertSessionHasErrors('include');
    expect(fn () => app(FederationCalendarExport::class)->build($federation, '2026-01-01', '2026-12-31', ['participants', 'expenses']))->toThrow(ValidationException::class);
})->with(['pdf', 'excel']);
