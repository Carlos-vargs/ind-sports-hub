<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Informe anual {{ $federation->acronym }} {{ $report['year'] }}</title>
<style>
@page { size: A4; margin: 18mm; }
h1, h2, h3 { page-break-after: avoid; } body { font-family: "DejaVu Sans", sans-serif; color: #171717; font-size: 9pt; line-height: 1.5; }
header { text-align: center; border-bottom: 1px solid #bbb; padding-bottom: 12px; }
header img { width: 80px; }
h1 { font-size: 16pt; } h2 { font-size: 12pt; margin-top: 18px; }
p { margin: 6px 0; word-wrap: break-word; }
.text { white-space: pre-wrap; word-wrap: break-word; }
.note { color: #555; font-size: 8pt; }
.indicator { margin: 6px 0; border-bottom: 1px solid #eee; padding-bottom: 4px; }
.category, .achievement { border-top: 1px solid #ddd; padding: 8px 0; }
</style></head><body>
<header>@include('reports.branding')<h1>Informe deportivo anual</h1><p><strong>{{ $federation->name }} ({{ $federation->acronym }})</strong></p><p>Año {{ $report['year'] }}</p></header>
<h2>Resumen e indicadores federativos</h2>
@if (($report['declared_athletes_count'] ?? null) !== null)<p>Total declarado por la federación: {{ $report['declared_athletes_count'] }}. Esta cifra es distinta de los expedientes registrados.</p>@endif
@foreach ($summary as [$label, $value])<p class="indicator"><strong>{{ $label }}:</strong> {{ $value ?? 'Sin información estructurada' }}</p>@endforeach
<h2>Categorías del período</h2>
@forelse ($report['categories'] as $category)
    <div class="category"><p><strong>{{ $category->name }}</strong> · {{ $category->discipline }}</p>
    @if ($category->branch)<p>Rama: {{ $category->branch }}</p>@endif
    @if ($category->sex)<p>Sexo: {{ ['female' => 'Femenino', 'male' => 'Masculino', 'mixed' => 'Mixto'][$category->sex] ?? $category->sex }}</p>@endif
    @if ($category->min_age !== null || $category->max_age !== null)<p>Edades: {{ $category->min_age ?? '—' }}–{{ $category->max_age ?? '—' }} años</p>@endif</div>
@empty<p>No hay categorías asociadas al estado anual.</p>@endforelse
<h2>Logros y resultados de los atletas</h2>
@forelse ($report['achievements'] as $item)
    <div class="achievement"><p><strong>{{ $item['athlete'] }}</strong>{{ $item['category'] ? ' · '.$item['category'] : '' }}</p>
    @if ($item['achievements'])<p class="text">{{ $item['achievements'] }}</p>@endif
    @if ($item['results'])<p class="text">{{ $item['results'] }}</p>@endif</div>
@empty<p>Sin logros o resultados registrados para este año.</p>@endforelse
<h2>Resultados individuales y colectivos por evento</h2>
@forelse (($report['event_results'] ?? []) as $result)
<div class="achievement"><p><strong>{{ $result['event'] }} · {{ $result['trial'] }}</strong></p><p>{{ $result['participation_kind'] === 'team' ? 'Equipo' : 'Individual' }}: {{ $result['entry'] }} · {{ $result['category'] ?? 'Categoría por confirmar' }} · {{ $result['modality'] ?? 'Modalidad por confirmar' }}</p><p>Integrantes: {{ collect($result['members'])->pluck('name')->implode(', ') }}</p>@if ($result['recognized'])<p>Reconocimiento individual: {{ $result['recognized'] }}</p>@endif<p>{{ $result['phase'] }} · Posición: {{ $result['position'] ?? 'Sin registrar' }} · Marca: {{ $result['mark'] ?? 'Sin registrar' }} {{ $result['unit'] }} · Medalla: {{ $result['medal'] ?? 'Sin registrar' }}</p><p>{{ $result['notes'] }}</p></div>
@empty<p>Sin resultados vinculados a eventos.</p>@endforelse
@if ($legacy)
    <h2>Informe manual anterior — conservación de datos</h2>
    <p class="note">Estos datos no se suman a las cifras calculadas. Se conservan para revisar y trasladar el historial a registros estructurados.</p>
    @foreach ($legacy as [$label, $value])<p><strong>{{ $label }}:</strong></p><p class="text">{{ $value }}</p>@endforeach
@endif
<h2>Criterios de lectura</h2>
@foreach ($notes as $note)<p class="note">{{ $note }}</p>@endforeach
</body></html>
