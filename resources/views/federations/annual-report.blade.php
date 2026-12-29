<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Informe anual {{ $federation->acronym }} {{ $report['year'] }}</title>
<style>
@page { size: A4 portrait; margin: 16mm 17mm 19mm; }
body { font-family: "DejaVu Sans", sans-serif; color: #272622; font-size: 8.5pt; line-height: 1.35; }
h1, h2, h3 { page-break-after: avoid; }
h1 { font-size: 22pt; line-height: 1.2; margin: 12px 0 8px; }
h2 { font-size: 13pt; margin: 22px 0 10px; padding-bottom: 6px; border-bottom: 2px solid #F59B32; }
h3 { font-size: 10pt; margin: 10px 0 5px; }
p { margin: 5px 0; word-wrap: break-word; }
header { border-bottom: 2px solid #F59B32; padding-bottom: 12px; margin-bottom: 14px; }
.kicker { color: #6E6A63; font-size: 8pt; letter-spacing: 1px; text-transform: uppercase; }
.year { color: #6E6A63; font-size: 11pt; }
.note { color: #6E6A63; font-size: 8pt; }
.callout { background: #FAF9F6; border-left: 3px solid #F59B32; padding: 9px 12px; margin: 12px 0; }
table { border-collapse: collapse; width: 100%; table-layout: fixed; }
td, th { word-wrap: break-word; vertical-align: top; }
.metrics { margin: 12px 0 16px; }
.metrics td { width: 25%; padding: 10px; border: 1px solid #DEDAD2; background: #FAF9F6; }
.metric-label { font-size: 8pt; color: #6E6A63; }
.metric-value { font-size: 22pt; font-weight: bold; margin-top: 6px; }
.chart-layout { page-break-inside: avoid; }
.chart-layout > tbody > tr > td { width: 50%; }
.chart-left { padding-right: 7px; }
.chart-right { padding-left: 7px; }
.panel { border: 1px solid #DEDAD2; padding: 10px; }
.panel h3 { margin-top: 0; }
.chart { width: 100%; height: auto; }
.chart-empty { color: #6E6A63; font-size: 8pt; padding: 28px 8px; text-align: center; border: 1px dashed #DEDAD2; }
.legend td { padding: 3px 0; font-size: 8pt; }
.legend-label { width: 67%; }
.legend-value { text-align: right; }
.swatch { display: inline-block; width: 7px; height: 7px; margin-right: 5px; }
.detail { page-break-before: always; }
.data-table { margin: 8px 0 12px; page-break-inside: avoid; }
.reading-notes { page-break-inside: avoid; }
.data-table th { background: #FAF9F6; text-align: left; font-weight: bold; }
.data-table td, .data-table th { padding: 5px 8px; border-bottom: 1px solid #DEDAD2; }
.data-table th:first-child, .data-table td:first-child { width: 63%; }
.data-table thead { display: table-header-group; }
.data-table tr { page-break-inside: avoid; }
.record { border-top: 1px solid #DEDAD2; padding-top: 8px; margin-top: 10px; }
.intro { page-break-after: avoid; }
.record-title { font-weight: bold; page-break-after: avoid; }
.text { white-space: pre-wrap; word-wrap: break-word; }
footer { position: fixed; bottom: -11mm; left: 0; right: 0; font-size: 7pt; color: #6E6A63; border-top: 1px solid #DEDAD2; padding-top: 5px; }
footer td:last-child { width: 22%; text-align: right; }
.page:after { content: counter(page); }
</style>
</head>
<body>
<footer><table><tr><td>{{ $federation->acronym }} · Informe deportivo anual {{ $report['year'] }}</td><td>Página <span class="page"></span></td></tr></table></footer>
<header>
    @include('reports.branding')
    <p class="kicker">Gestión deportiva · Resumen ejecutivo</p>
    <h1>Informe deportivo anual</h1>
    <p><strong>{{ $federation->name }} ({{ $federation->acronym }})</strong></p>
    <p class="year">Año {{ $report['year'] }}</p>
</header>
<p class="note">Consolidado desde el historial deportivo, las competencias registradas y las asignaciones aceptadas.</p>
<table class="metrics"><tr>
    @foreach ([['Atletas registrados', $report['reported_athletes_count']], ['Atletas activos', $report['active_athletes_count']], ['Alto rendimiento', $report['high_performance_athletes_count']], ['Medallas registradas', $report['medals']['total']]] as [$label, $value])
        <td><div class="metric-label">{{ $label }}</div><div class="metric-value">{{ $value }}</div></td>
    @endforeach
</tr></table>
<table class="chart-layout"><tbody><tr>
    <td class="chart-left"><div class="panel">
        <h3>Estado de los atletas</h3>
        <p class="note">Distribución según el estado anual registrado.</p>
        @if ($charts['athletes']['image'])
            <img class="chart" src="{{ $charts['athletes']['image'] }}" alt="Distribución de atletas por estado">
        @else
            <p class="chart-empty">No hay expedientes de atletas registrados para este período.</p>
        @endif
        <table class="legend">
            @foreach ($charts['athletes']['items'] as $item)
                <tr><td class="legend-label"><span class="swatch" style="background: {{ $item['color'] }};"></span>{{ $item['label'] }}</td><td class="legend-value">{{ $item['value'] }}{{ $item['percentage'] !== null ? ' · '.$item['percentage'] : '' }}</td></tr>
            @endforeach
        </table>
    </div></td>
    <td class="chart-right"><div class="panel">
        <h3>Medallas registradas</h3>
        <p class="note">Cantidades conocidas del historial y resultados finales.</p>
        @if ($charts['medals']['image'])
            <img class="chart" src="{{ $charts['medals']['image'] }}" alt="Medallas de oro, plata y bronce">
        @else
            <p class="chart-empty">No hay medallas registradas para este período. No certifica ausencia de actividad.</p>
        @endif
        <table class="legend">
            @foreach ($charts['medals']['items'] as $item)
                <tr><td class="legend-label">{{ $item['label'] }}</td><td class="legend-value">{{ $item['value'] }}</td></tr>
            @endforeach
        </table>
        @if ($report['medals']['records_with_unknown_medals'] > 0)
            <p class="note">Registros con medallas incompletas: {{ $report['medals']['records_with_unknown_medals'] }}. Solo se suman las cantidades conocidas.</p>
        @endif
    </div></td>
</tr></tbody></table>
<div class="callout">
    <p>El período reúne <strong>{{ $report['reported_athletes_count'] }} {{ $report['reported_athletes_count'] === 1 ? 'expediente' : 'expedientes' }}</strong>, de los cuales <strong>{{ $report['active_athletes_count'] }} {{ $report['active_athletes_count'] === 1 ? 'tiene' : 'tienen' }} estado activo</strong>. Se registran <strong>{{ $report['high_performance_athletes_count'] }} {{ $report['high_performance_athletes_count'] === 1 ? 'atleta' : 'atletas' }} de alto rendimiento</strong> y <strong>{{ $report['medals']['total'] }} {{ $report['medals']['total'] === 1 ? 'medalla' : 'medallas' }}</strong>.</p>
    @if (! $report['has_history'])<p class="note">No hay historial deportivo estructurado para este año. Los ceros muestran registros disponibles y no certifican ausencia de actividad.</p>@endif
    @if (($report['declared_athletes_count'] ?? null) !== null)<p class="note">Total declarado por la federación: {{ $report['declared_athletes_count'] }}. Esta cifra es distinta de los expedientes registrados.</p>@endif
</div>
<p class="note">A continuación: atletas y categorías · resultados · indicadores federativos · presupuesto · criterios de lectura.</p>
<div class="detail">
<h2>01 · Atletas y categorías</h2>
<p class="note intro">Estado anual de los expedientes registrados. La condición de alto rendimiento sin registrar se mantiene separada de la confirmada.</p>
<table class="data-table"><thead><tr><th>Indicador</th><th>Cantidad</th></tr></thead><tbody>
    @foreach (array_slice($summary, 0, 7) as [$label, $value])<tr><td>{{ $label }}</td><td>{{ $value ?? 'Sin información estructurada' }}</td></tr>@endforeach
</tbody></table>
@if (($report['declared_athletes_count'] ?? null) !== null)<p class="note">Total declarado por la federación: {{ $report['declared_athletes_count'] }}. Esta cifra es distinta de los expedientes registrados.</p>@endif
<h3>Categorías del período</h3>
@forelse ($report['categories'] as $category)
    <div class="record"><p class="record-title">{{ $category->name }} · {{ $category->discipline }}</p>
    @if ($category->branch)<p>Rama: {{ $category->branch }}</p>@endif
    @if ($category->sex)<p>Sexo: {{ ['female' => 'Femenino', 'male' => 'Masculino', 'mixed' => 'Mixto'][$category->sex] ?? $category->sex }}</p>@endif
    @if ($category->min_age !== null || $category->max_age !== null)<p>Edades: {{ $category->min_age ?? '—' }}–{{ $category->max_age ?? '—' }} años</p>@endif</div>
@empty<p>No hay categorías asociadas al estado anual.</p>@endforelse
<h2>02 · Logros y resultados</h2>
<h3>Logros y resultados de los atletas</h3>
<p class="note intro">Información del historial individual, conservada íntegramente.</p>
@forelse ($report['achievements'] as $item)
    <div class="record"><p class="record-title">{{ $item['athlete'] }}{{ $item['category'] ? ' · '.$item['category'] : '' }}</p>
    @if ($item['achievements'])<p class="text">{{ $item['achievements'] }}</p>@endif
    @if ($item['results'])<p class="text">{{ $item['results'] }}</p>@endif</div>
@empty<p>Sin logros o resultados registrados para este año.</p>@endforelse
<h3>Resultados individuales y colectivos por evento</h3>
<p class="note intro">Resultados registrados en competencias, separados del relato histórico individual.</p>
@forelse (($report['event_results'] ?? []) as $result)
    <div class="record"><p class="record-title">{{ $result['event'] }} · {{ $result['trial'] }}</p>
    <p>{{ $result['participation_kind'] === 'team' ? 'Equipo' : 'Individual' }}: {{ $result['entry'] }} · {{ $result['category'] ?? 'Categoría por confirmar' }} · {{ $result['modality'] ?? 'Modalidad por confirmar' }}</p>
    <p>Integrantes: {{ collect($result['members'])->pluck('name')->implode(', ') }}</p>
    @if ($result['recognized'])<p>Reconocimiento individual: {{ $result['recognized'] }}</p>@endif
    <p>{{ $result['phase'] }} · Posición: {{ $result['position'] ?? 'Sin registrar' }} · Marca: {{ $result['mark'] ?? 'Sin registrar' }} {{ $result['unit'] }} · Medalla: {{ ['gold' => 'Oro', 'silver' => 'Plata', 'bronze' => 'Bronce'][$result['medal']] ?? $result['medal'] ?? 'Sin registrar' }}</p>
    <p class="text">{{ $result['notes'] }}</p></div>
@empty<p>Sin resultados vinculados a eventos.</p>@endforelse
<h2>03 · Indicadores federativos</h2>
<table class="data-table"><thead><tr><th>Indicador</th><th>Valor registrado</th></tr></thead><tbody>
    @foreach (array_slice($summary, 12, 5) as [$label, $value])<tr><td>{{ $label }}</td><td>{{ $value ?? 'Sin información estructurada' }}</td></tr>@endforeach
</tbody></table>
<p class="note">Los eventos actuales provienen del calendario; los indicadores históricos pueden proceder de la plantilla o del informe manual anterior. Sin información estructurada no equivale a cero.</p>
<h2>04 · Presupuesto</h2>
<p class="note intro">Asignaciones aceptadas del año. Las monedas se presentan por separado, sin conversión ni suma entre NIO y USD.</p>
<table class="data-table"><thead><tr><th>Concepto y moneda</th><th>Importe</th></tr></thead><tbody>
    @foreach (array_slice($summary, 17) as [$label, $value])<tr><td>{{ $label }}</td><td>{{ $value ?? 'Sin información estructurada' }}</td></tr>@endforeach
</tbody></table>
@if ($legacy)
    <h2>05 · Informe manual anterior</h2>
    <p class="note intro">Estos datos no se suman a las cifras calculadas. Se conservan para revisar y trasladar el historial a registros estructurados.</p>
    @foreach ($legacy as [$label, $value])<div class="record"><p class="record-title">{{ $label }}</p><p class="text">{{ $value }}</p></div>@endforeach
@endif
<div class="reading-notes">
<h2>{{ $legacy ? '06' : '05' }} · Criterios de lectura</h2>
@foreach ($notes as $note)<p class="note">{{ $note }}</p>@endforeach
</div>
</div>
</body>
</html>
