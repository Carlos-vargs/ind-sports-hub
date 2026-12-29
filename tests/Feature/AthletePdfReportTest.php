<?php

use App\Models\Federation;
use App\Services\AthletePdfReport;
use App\Services\ReportBranding;
use Dompdf\Dompdf;
use Dompdf\Options;

function athletePdfFixture(int $years = 1, bool $long = false): array
{
    $history = collect(range(0, max(0, $years - 1)))->take($years)->map(fn ($index) => (object) [
        'id' => $index + 1, 'year' => 2026 - $index, 'federation_id' => $index % 2 ? 2 : 1, 'scope' => 'national',
        'national_ranking' => 'Finalista del circuito ficticio', 'international_ranking' => null,
        'achievements' => $long && $index === 0 ? str_repeat('Logro ficticio extenso para revisar el salto de página y conservar el texto completo. ', 120).'FIN DEL LOGRO EXTENSO' : 'Logro ficticio <script>alert("demo")</script>',
        'results' => 'Resultado ficticio final '.$index, 'gold_medals' => $index === 0 ? 0 : 2, 'silver_medals' => 1, 'bronze_medals' => null,
    ]);

    return [
        'athlete' => ['first_name' => 'Andrea', 'last_name' => $long ? 'Atleta ficticia con apellidos extensos para comprobar la distribución institucional del documento' : 'Demostración', 'discipline' => 'Atletismo', 'category' => null, 'academy' => null, 'department' => null, 'age' => 25, 'birth_date' => null, 'sex' => null, 'status' => 'active', 'is_high_performance' => true, 'from_school_sport' => null],
        'federation' => ['id' => 1, 'name' => 'Federación ficticia de atletismo', 'acronym' => 'FFA'],
        'history' => $history,
        'seasons' => $history->map(fn ($row) => (object) ['year' => $row->year, 'federation_id' => $row->federation_id, 'status' => $row->id % 2 ? 'active' : null, 'is_high_performance' => null, 'category' => null]),
        'eventResults' => [], 'memberships' => [], 'identification' => null,
        'brandImages' => app(ReportBranding::class)->images(new Federation),
    ];
}

function athleteSvg(string $image): DOMDocument
{
    $xml = new DOMDocument;
    expect($xml->loadXML(base64_decode(substr($image, strlen('data:image/svg+xml;base64,')))))->toBeTrue();

    return $xml;
}

test('athlete pdf aggregates known manual medals and keeps same-year states across federations', function () {
    $data = athletePdfFixture();
    $duplicate = clone $data['history'][0];
    $duplicate->gold_medals = 3;
    $duplicate->silver_medals = null;
    $data['history']->push($duplicate);
    $state = clone $data['seasons'][0];
    $state->federation_id = 2;
    $state->status = 'inactive';
    $data['seasons']->push($state);
    $data['eventResults'] = [['year' => 2020, 'medal' => 'gold']];
    $report = (new AthletePdfReport)->build($data);
    expect($report['season_years'])->toBe(1)->and($report['season_count'])->toBe(2)
        ->and($report['manual_total'])->toBe(4)->and($report['incomplete'])->toBeTrue()
        ->and($report['coverage'])->toBe('2020–2026')
        ->and($report['medal_blocks'][0]['rows'][0])->toMatchArray(['gold_medals' => 3, 'silver_medals' => 1, 'bronze_medals' => null])
        ->and($report['seasons_by_year'][2026])->toHaveCount(2)
        ->and(array_column($report['states'], 'value'))->toBe([1, 1, 0]);
    athleteSvg($report['donut']);
    athleteSvg($report['medal_blocks'][0]['image']);
});

test('athlete pdf distinguishes empty unknown and explicitly zero medals', function () {
    $service = new AthletePdfReport;
    $empty = $service->build(athletePdfFixture(0));
    expect($empty['manual_total'])->toBeNull()->and($empty['donut'])->toBeNull()->and($empty['medal_blocks'])->toBe([]);
    $data = athletePdfFixture();
    foreach (AthletePdfReport::MEDALS as $key => $style) {
        $data['history'][0]->$key = null;
    }
    $unknown = $service->build($data);
    expect($unknown['manual_total'])->toBeNull()->and($unknown['medal_blocks'][0]['image'])->toBeNull();
    foreach (AthletePdfReport::MEDALS as $key => $style) {
        $data['history'][0]->$key = 0;
    }
    $zero = $service->build($data);
    expect($zero['manual_total'])->toBe(0)->and($zero['incomplete'])->toBeFalse();
    expect(athleteSvg($zero['donut'])->getElementsByTagName('circle')->length)->toBe(2);
    foreach (athleteSvg($zero['medal_blocks'][0]['image'])->getElementsByTagName('rect') as $rect) {
        expect($rect->getAttribute('height'))->toBe('0.000');
    }
});

test('athlete pdf chunks every registered year without synthesizing missing years', function () {
    $data = athletePdfFixture(18);
    $report = (new AthletePdfReport)->build($data);
    expect(array_map(fn ($block) => count($block['rows']), $report['medal_blocks']))->toBe([8, 8, 2])
        ->and(array_column($report['medal_blocks'][0]['rows'], 'year'))->toBe(range(2019, 2026));
    foreach ($report['medal_blocks'] as $block) {
        athleteSvg($block['image']);
    }
    $data = athletePdfFixture(3);
    $data['history'] = $data['history']->reject(fn ($record) => $record->year === 2025);
    expect(array_column((new AthletePdfReport)->build($data)['medal_blocks'][0]['rows'], 'year'))->toBe([2024, 2026]);
});

test('athlete pdf renders complete escaped detail for visual review', function (int $years, bool $long) {
    $data = athletePdfFixture($years, $long);
    $data['report'] = (new AthletePdfReport)->build($data);
    $html = view('athletes.record', $data)->render();
    expect($html)->toContain('Expediente deportivo', '01 · Información deportiva', '05 · Resultados de eventos')
        ->not->toContain('<script>', '06 · Identificación y documentos');
    if ($long) {
        expect($html)->toContain('FIN DEL LOGRO EXTENSO');
    }
    $options = new Options;
    $options->set('isRemoteEnabled', false);
    $options->set('isPhpEnabled', false);
    $options->set('isJavascriptEnabled', false);
    $pdf = new Dompdf($options);
    $pdf->loadHtml($html, 'UTF-8');
    $pdf->setPaper('A4');
    $pdf->render();
    expect($pdf->output())->toStartWith('%PDF-')->and($pdf->getCanvas()->get_page_count())->toBeGreaterThanOrEqual(2);
    if ($directory = getenv('IND_ATHLETE_PDF_PREVIEW_DIR')) {
        if (! is_dir($directory)) {
            mkdir($directory, 0775, true);
        }
        file_put_contents($directory.'/athlete-'.$years.($long ? '-long' : '').'.pdf', $pdf->output());
    }
})->with([[0, false], [1, false], [18, true]]);

test('athlete pdf keeps collective event detail separate from manual medals', function () {
    $data = athletePdfFixture();
    $data['eventResults'] = [[
        'event' => 'Competencia ficticia <equipo>', 'year' => 2026, 'trial' => 'Prueba ficticia', 'category' => 'Libre', 'modality' => null,
        'participation_kind' => 'team', 'entry' => 'Equipo ficticio', 'phase' => 'Final', 'is_final' => true, 'position' => 1, 'mark' => null, 'unit' => null, 'medal' => 'gold',
        'members' => [['name' => 'Integrante ficticio']], 'recognized' => null, 'attempt' => null, 'score' => '2', 'opponent_score' => '0',
        'opponent' => 'Rival ficticio', 'opponent_representation' => null, 'outcome' => 'win', 'notes' => 'Nota ficticia del evento',
    ]];
    $data['report'] = (new AthletePdfReport)->build($data);
    $html = view('athletes.record', $data)->render();
    expect($data['report']['manual_total'])->toBe(1);
    expect($html)->toContain('Competencia ficticia &lt;equipo&gt;', 'Integrante ficticio', 'Victoria', 'Nota ficticia del evento', 'Rival ficticio');
});
