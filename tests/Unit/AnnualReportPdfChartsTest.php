<?php

use App\Services\AnnualReportPdfCharts;

function pdfChartReport(array $states = [6, 3, 1], array $medals = [4, 2, 1]): array
{
    return [
        'reported_athletes_count' => array_sum($states),
        'active_athletes_count' => $states[0],
        'inactive_athletes_count' => $states[1],
        'unknown_status_count' => $states[2],
        'medals' => ['gold_medals' => $medals[0], 'silver_medals' => $medals[1], 'bronze_medals' => $medals[2], 'total' => array_sum($medals)],
    ];
}

function chartXml(string $image): DOMDocument
{
    $xml = new DOMDocument;
    expect($xml->loadXML(base64_decode(substr($image, strlen('data:image/svg+xml;base64,')))))->toBeTrue();

    return $xml;
}

test('pdf charts preserve counts percentages and deterministic svg geometry', function () {
    $service = new AnnualReportPdfCharts;
    $charts = $service->build(pdfChartReport());
    expect($charts)->toBe($service->build(pdfChartReport()))
        ->and(array_column($charts['athletes']['items'], 'value'))->toBe([6, 3, 1])
        ->and(array_column($charts['athletes']['items'], 'percentage'))->toBe(['60%', '30%', '10%']);
    $donut = chartXml($charts['athletes']['image']);
    expect($donut->getElementsByTagName('path')->length)->toBe(3)
        ->and($donut->getElementsByTagName('circle')->length)->toBe(1);
    $bars = chartXml($charts['medals']['image'])->getElementsByTagName('rect');
    expect($bars->length)->toBe(3)
        ->and($bars->item(0)->getAttribute('height'))->toBe('130.000')
        ->and($bars->item(1)->getAttribute('height'))->toBe('65.000')
        ->and($bars->item(2)->getAttribute('height'))->toBe('32.500');
});

test('pdf donut renders a full circle for a single state', function (array $states) {
    $charts = (new AnnualReportPdfCharts)->build(pdfChartReport($states));
    $donut = chartXml($charts['athletes']['image']);
    expect($donut->getElementsByTagName('path')->length)->toBe(0)
        ->and($donut->getElementsByTagName('circle')->length)->toBe(2)
        ->and(array_column($charts['athletes']['items'], 'percentage'))->toContain('100%');
})->with([[[10, 0, 0]], [[0, 10, 0]], [[0, 0, 10]]]);

test('pdf charts keep zero and unknown values without artificial percentages', function () {
    $charts = (new AnnualReportPdfCharts)->build(pdfChartReport([0, 0, 0], [0, 0, 0]));
    expect($charts['athletes']['image'])->toBeNull()
        ->and($charts['medals']['image'])->toBeNull()
        ->and(array_column($charts['athletes']['items'], 'percentage'))->toBe([null, null, null])
        ->and(array_column($charts['medals']['items'], 'value'))->toBe([0, 0, 0]);
    $charts = (new AnnualReportPdfCharts)->build(pdfChartReport([1, 1, 1], [0, 1, 0]));
    expect(array_column($charts['athletes']['items'], 'percentage'))->toBe(['33,3%', '33,3%', '33,3%'])
        ->and(chartXml($charts['medals']['image'])->getElementsByTagName('rect')->item(0)->getAttribute('height'))->toBe('0.000');
});
