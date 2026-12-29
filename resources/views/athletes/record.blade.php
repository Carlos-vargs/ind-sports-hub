<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Registro de {{ $athlete['first_name'] }} {{ $athlete['last_name'] }}</title>
<style>
@page { size: A4 portrait; margin: 16mm 17mm 19mm; }
body { font-family: "DejaVu Sans", sans-serif; color: #272622; font-size: 8.5pt; line-height: 1.35; }
h1, h2, h3, h4 { page-break-after: avoid; word-wrap: break-word; }
h1 { font-size: 18pt; line-height: 1.2; margin: 8px 0; }
h2 { font-size: 13pt; margin: 18px 0 10px; border-bottom: 2px solid #F59B32; padding-bottom: 5px; }
h3 { font-size: 11pt; margin: 12px 0 6px; }
h4 { font-size: 9pt; margin: 8px 0 4px; }
p { margin: 5px 0; word-wrap: break-word; }
header img { height: 40px !important; }
header p { margin: 3px 0; }
header { border-bottom: 2px solid #F59B32; padding-bottom: 10px; margin-bottom: 12px; }
.kicker { text-transform: uppercase; letter-spacing: 1px; color: #6E6A63; font-size: 8pt; }
.note, .label { color: #6E6A63; font-size: 8pt; }
.badge { display: inline-block; border: 1px solid #DEDAD2; border-radius: 8px; padding: 2px 7px; font-size: 8pt; }
.success { background: #D1FAE5; color: #065F46; border-color: #6EE7B7; }
.info { background: #DBEAFE; color: #1E3A8A; border-color: #93C5FD; }
.secondary { background: #F1F0ED; }
table { width: 100%; border-collapse: collapse; table-layout: fixed; }
td, th { vertical-align: top; word-wrap: break-word; }
.metrics { margin: 12px 0; }
.metrics td { width: 33.3%; padding: 6px; border: 1px solid #DEDAD2; background: #FAF9F6; }
.metric { font-size: 18pt; font-weight: bold; }
.charts > tbody > tr > td { width: 50%; }
.charts { page-break-inside: avoid; }
.panel { border: 1px solid #DEDAD2; padding: 8px; }
.left { padding-right: 6px; } .right { padding-left: 6px; }
.panel h3 { margin-top: 0; }
.bar-chart { width: 100%; height: auto; }
.donut { height: 130px; width: 195px; }
.empty { color: #6E6A63; border: 1px dashed #DEDAD2; padding: 15px 6px; }
.swatch { display: inline-block; width: 6px; height: 6px; margin-right: 4px; }
.data-table { margin: 6px 0 10px; }
.data-table thead { display: table-header-group; }
.data-table th { background: #FAF9F6; text-align: left; }
.data-table td, .data-table th { padding: 5px 7px; border-bottom: 1px solid #DEDAD2; }
.data-table tr { page-break-inside: avoid; }
.medal-table { font-size: 7pt; }
.medal-table td, .medal-table th { padding: 2px; }
.legend td { padding: 5px 0; } .legend td:last-child { width: 16%; text-align: right; }
.callout { background: #FAF9F6; border-left: 3px solid #F59B32; padding: 6px 8px; margin: 8px 0; }
.detail { page-break-before: always; }
.detail h2 { margin-top: 14px; }
.detail .data-table td { padding: 4px 7px; }
.timeline { border-left: 2px solid #DEDAD2; padding-left: 12px; }
.season { page-break-inside: avoid; border-bottom: 1px solid #DEDAD2; padding: 5px 0; }
.record-heading, .detail .panel { page-break-inside: avoid; }
.record { border-top: 1px solid #DEDAD2; padding-top: 5px; margin: 10px 0; }
.text { white-space: pre-wrap; word-wrap: break-word; }
footer { position: fixed; bottom: -11mm; left: 0; right: 0; color: #6E6A63; font-size: 7pt; border-top: 1px solid #DEDAD2; padding-top: 4px; }
footer td:first-child { width: 83%; } footer td:last-child { text-align: right; }
.page:after { content: counter(page); }
</style></head><body>
@php
$knownBoolean = fn ($value) => $value === null ? 'Sin registrar' : ($value ? 'Sí' : 'No');
$statusLabels = ['active' => 'Activo', 'inactive' => 'Inactivo'];
$outcomeLabels = ['win' => 'Victoria', 'loss' => 'Derrota', 'draw' => 'Empate', 'qualified' => 'Clasificado', 'eliminated' => 'Eliminado', 'disqualified' => 'Descalificado', 'did_not_start' => 'No inició', 'did_not_finish' => 'No terminó'];
$scopeLabels = ['municipal' => 'Municipal', 'departmental' => 'Departamental', 'regional' => 'Regional territorial', 'national' => 'Nacional', 'international' => 'Internacional'];
@endphp
<footer><table><tr><td>{{ $athlete['first_name'] }} {{ $athlete['last_name'] }} · {{ $federation['acronym'] }}</td><td>Página <span class="page"></span></td></tr></table></footer>
<header>
@include('reports.branding')
<p class="kicker">Expediente deportivo · Resumen</p>
<h1 style="font-size: {{ mb_strlen($athlete['first_name'].' '.$athlete['last_name']) > 110 ? '14pt' : '18pt' }}">{{ $athlete['first_name'] }} {{ $athlete['last_name'] }}</h1>
<p>{{ $federation['name'] }} · {{ $federation['acronym'] }}</p>
<p>{{ $athlete['discipline'] }} · {{ $athlete['category'] ?? 'Categoría sin registrar' }}</p>
<p><span class="badge {{ $athlete['status'] === 'active' ? 'success' : 'secondary' }}">{{ $statusLabels[$athlete['status']] ?? 'Estado sin registrar' }}</span> @if ($athlete['is_high_performance'] === true)<span class="badge info">Alto rendimiento</span>@endif</p>
<p class="note">Generado: {{ $report['generated_at'] }} · Cobertura del historial: {{ $report['coverage'] }}</p>
</header>
<table class="metrics"><tr>
<td><div class="label">Años con estados registrados</div><div class="metric">{{ $report['season_years'] }}</div></td>
<td><div class="label">Registros anuales de estado</div><div class="metric">{{ $report['season_count'] }}</div></td>
<td><div class="label">Medallas manuales conocidas{{ $report['incomplete'] ? ' · parcial' : '' }}</div><div class="metric">{{ $report['manual_total'] === null ? 'Sin registrar' : number_format($report['manual_total'], 0, ',', '.') }}</div></td>
</tr></table>
<table class="charts"><tbody><tr>
<td class="left"><div class="panel"><h3>Medallas por año</h3><p class="note">Historial manual · hasta ocho años registrados más recientes.</p>
@if (count($report['medal_blocks']))
@include('athletes.partials.medal-chart', ['block' => $report['medal_blocks'][0]])
@else<p class="empty">Sin historial manual registrado.</p>@endif
</div></td>
<td class="right"><div class="panel"><h3>Trayectoria registrada</h3><p class="note">Distribución de registros anuales, no de años únicos.</p>
@if ($report['donut'])<img class="donut" src="{{ $report['donut'] }}" alt="Registros anuales por estado">@else<p class="empty">Sin estados anuales registrados.</p>@endif
<table class="legend">@foreach ($report['states'] as $state)<tr><td><span class="swatch" style="background:{{ $state['color'] }}"></span>{{ $state['label'] }}</td><td>{{ $state['value'] }}</td></tr>@endforeach</table>
</div></td>
</tr></tbody></table>
<div class="callout">
<p>@if ($report['coverage'] === 'Sin historial fechado')Todavía no hay historial fechado.@else El historial fechado abarca <strong>{{ $report['coverage'] }}</strong>.@endif Se documentan <strong>{{ $report['season_count'] }} {{ $report['season_count'] === 1 ? 'registro de estado' : 'registros de estado' }}</strong> en <strong>{{ $report['season_years'] }} {{ $report['season_years'] === 1 ? 'año distinto' : 'años distintos' }}</strong>; estado activo: {{ $report['states'][0]['value'] }}, inactivo: {{ $report['states'][1]['value'] }} y sin informar: {{ $report['states'][2]['value'] }}.</p>
<p class="note">{{ $report['manual_total'] === null ? 'No hay cantidades de medallas manuales informadas.' : 'Las medallas conocidas del historial manual suman '.number_format($report['manual_total'], 0, ',', '.').'.' }} Los resultados por evento se presentan por separado.</p>
@if ($report['incomplete'])<p class="note">Hay cantidades de medallas sin completar: las sumas son parciales.</p>@endif
</div>
<div class="detail">
<h2>01 · Información deportiva</h2>
<p class="note">«Sin registrar» indica información desconocida; cero es una cantidad informada. Los años ausentes no certifican ausencia de actividad. Un año puede incluir estados de distintas federaciones.</p>
@php
$information = [
    'Disciplina' => $athlete['discipline'],
    'Categoría' => $athlete['category'],
    'Academia' => $athlete['academy'],
    'Departamento o región' => $athlete['department'],
    'Fecha de nacimiento' => $athlete['birth_date'] ? \Illuminate\Support\Carbon::parse($athlete['birth_date'])->format('d/m/Y') : null,
    ($athlete['birth_date'] ? 'Edad calculada' : 'Edad registrada') => $athlete['age'],
    'Sexo' => ['male' => 'Masculino', 'female' => 'Femenino', 'other' => 'Otro'][$athlete['sex']] ?? null,
    'Alto rendimiento' => $knownBoolean($athlete['is_high_performance']),
    'Proviene del deporte escolar' => $knownBoolean($athlete['from_school_sport']),
];
@endphp
<table class="data-table"><tbody>
@foreach (array_chunk($information, 2, true) as $fields)
<tr>@foreach ($fields as $label => $value)<td><span class="label">{{ $label }}</span><br>{{ $value ?? 'Sin registrar' }}</td>@endforeach @if (count($fields) === 1)<td></td>@endif</tr>
@endforeach
</tbody></table>
<h2>02 · Estado por año</h2>
@forelse ($report['seasons_by_year'] as $year => $records)
<div class="timeline"><h3>● {{ $year }}</h3>
@foreach ($records as $season)<div class="season">
<p><span class="badge {{ $season->status === 'active' ? 'success' : 'secondary' }}">{{ $statusLabels[$season->status] ?? 'Estado sin registrar' }}</span> @if ($season->federation_id !== $federation['id'])<span class="badge secondary">Federación anterior</span>@endif</p>
<p><strong>Categoría:</strong> {{ $season->category?->name ?? 'Sin registrar' }}@if ($season->category) · {{ $season->category->discipline }}@endif</p>
<p><strong>Alto rendimiento:</strong> {{ $knownBoolean($season->is_high_performance) }}</p>
</div>@endforeach</div>
@empty<p>Sin estados anuales registrados.</p>@endforelse
<h2>03 · Historial anual de rendimiento</h2>
@foreach (array_slice($report['medal_blocks'], 1) as $block)
<div class="panel"><h3>Medallas manuales · {{ $block['rows'][0]['year'] }}–{{ $block['rows'][count($block['rows']) - 1]['year'] }}</h3>
@include('athletes.partials.medal-chart', ['block' => $block])</div>
@endforeach
@forelse ($report['history_by_year'] as $year => $records)
@foreach ($records as $record)<div class="record"><div class="record-heading">
@if ($loop->first)<h3>{{ $year }}</h3>@endif
<p class="note">Registro {{ $loop->iteration }}@if ($record->scope) · {{ $scopeLabels[$record->scope] ?? $record->scope }}@endif @if ($record->federation_id !== null && $record->federation_id !== $federation['id']) · Federación anterior @endif</p>
<table class="data-table"><tbody>
@foreach (['Ranking nacional' => 'national_ranking', 'Ranking internacional' => 'international_ranking'] as $label => $field)<tr><th>{{ $label }}</th><td>{{ $record->$field ?? 'Sin registrar' }}</td></tr>@endforeach
</tbody></table></div>
<table class="data-table"><tr>@foreach (\App\Services\AthletePdfReport::MEDALS as $key => [$label, $color])<td><span class="label">{{ $label }}</span><br><strong>{{ $record->$key === null ? 'Sin registrar' : number_format($record->$key, 0, ',', '.') }}</strong></td>@endforeach</tr></table>
@foreach (['Logros deportivos' => 'achievements', 'Resultados' => 'results'] as $label => $field)<h4>{{ $label }}</h4><p class="text">{{ $record->$field ?? 'Sin registrar' }}</p>@endforeach
</div>@endforeach
@empty<p>Sin historial anual de rendimiento registrado.</p>@endforelse
<h2>04 · Selecciones y preselecciones</h2>
@forelse (($memberships ?? []) as $membership)<div class="record"><h3>{{ $membership->team->name }}</h3><p>Ingreso: {{ $membership->joined_on?->format('d/m/Y') ?? 'Sin fecha informada' }} · Salida: {{ $membership->left_on?->format('d/m/Y') ?? 'Membresía abierta' }}</p></div>@empty<p>Sin membresías registradas.</p>@endforelse
<h2>05 · Resultados de eventos</h2>
<p class="note">Estos resultados no se suman a las medallas del historial manual.</p>
@forelse (($eventResults ?? []) as $result)<div class="record"><h3>{{ $result['event'] }} · {{ $result['year'] }}</h3><p>{{ $result['trial'] }} · {{ $result['category'] ?? 'Categoría sin registrar' }} · {{ $result['modality'] ?? 'Modalidad sin registrar' }}</p><p>{{ $result['participation_kind'] === 'team' ? 'Logro colectivo' : 'Participación individual' }}: {{ $result['entry'] }}</p><p>{{ $result['phase'] }} · {{ $result['is_final'] ? 'Final' : 'Intermedio' }} · Posición: {{ $result['position'] ?? 'Sin registrar' }} · Marca: {{ $result['mark'] ?? 'Sin registrar' }} {{ $result['unit'] }} · Medalla: {{ ['gold' => 'Oro', 'silver' => 'Plata', 'bronze' => 'Bronce'][$result['medal']] ?? 'Sin registrar' }}</p>
@if (count($result['members']))<p>Integrantes: {{ collect($result['members'])->pluck('name')->join(' · ') }}</p>@endif
@foreach (['Reconocimiento individual' => 'recognized', 'Intento' => 'attempt', 'Puntuación' => 'score', 'Puntuación rival' => 'opponent_score', 'Rival' => 'opponent', 'Representación rival' => 'opponent_representation', 'Resultado' => 'outcome', 'Notas' => 'notes'] as $label => $field)@if ($result[$field] !== null)<h4>{{ $label }}</h4><p class="text">{{ $field === 'outcome' ? ($outcomeLabels[$result[$field]] ?? $result[$field]) : $result[$field] }}</p>@endif @endforeach
</div>@empty<p>Sin resultados vinculados.</p>@endforelse
@if ($identification)
<h2>06 · Identificación y documentos</h2><p><strong>Tipo de identificación:</strong> {{ $identification['type_label'] }}</p>@if ($identification['identification_type'] === 'identity')<p><strong>Número de cédula:</strong> {{ $identification['identity_number'] ?? 'Sin registrar' }}</p>@endif
@forelse ($identification['documents'] as $document)<p>{{ $identification['document_types'][$document['type']] ?? 'Documento' }}: {{ $document['name'] }}</p>@empty<p>No hay archivos registrados.</p>@endforelse
@endif
</div></body></html>
