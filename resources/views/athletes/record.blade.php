<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Registro de {{ $athlete['first_name'] }} {{ $athlete['last_name'] }}</title>
<style>@page { size: A4; margin: 18mm; } h1, h2, h3 { page-break-after: avoid; } body { font-family: "DejaVu Sans", sans-serif; font-size: 9pt; color: #171717; line-height: 1.5; } header { text-align: center; border-bottom: 1px solid #bbb; padding-bottom: 12px; } header img { width: 80px; } h1 { font-size: 16pt; } h2 { font-size: 12pt; margin-top: 18px; } h3 { font-size: 10pt; } p { margin: 6px 0; word-wrap: break-word; } .text { white-space: pre-wrap; word-wrap: break-word; } .record { border-top: 1px solid #ddd; padding-top: 8px; margin-top: 12px; }</style></head><body>
@php($knownBoolean = fn ($value) => $value === null ? 'Sin registrar' : ($value ? 'Sí' : 'No'))
<header>@include('reports.branding')<h1>Registro del atleta</h1><p><strong>{{ $athlete['first_name'] }} {{ $athlete['last_name'] }}</strong></p><p>{{ $federation['name'] }} · {{ $federation['acronym'] }}</p><p>Estado: {{ $athlete['status'] === 'active' ? 'Activo' : 'Inactivo' }}</p></header>
<h2>Información deportiva</h2>
@foreach (['Disciplina' => 'discipline', 'Categoría' => 'category', 'Academia' => 'academy', 'Departamento o región' => 'department', ($athlete['birth_date'] ? 'Edad calculada' : 'Edad registrada') => 'age'] as $label => $field)<p><strong>{{ $label }}:</strong> {{ $athlete[$field] ?? 'Sin registrar' }}</p>@endforeach
@foreach (['Alto rendimiento' => 'is_high_performance', 'Proviene del deporte escolar' => 'from_school_sport'] as $label => $field)<p><strong>{{ $label }}:</strong> {{ $knownBoolean($athlete[$field]) }}</p>@endforeach
<h2>Estado por año</h2>
@forelse ($seasons as $season)<div class="record"><h3>{{ $season->year }}</h3><p><strong>Estado:</strong> {{ ['active' => 'Activo', 'inactive' => 'Inactivo'][$season->status] ?? 'Sin registrar' }}</p><p><strong>Alto rendimiento:</strong> {{ $knownBoolean($season->is_high_performance) }}</p><p><strong>Categoría:</strong> {{ $season->category?->name ?? 'Sin registrar' }}@if ($season->category) · {{ $season->category->discipline }}@endif</p></div>@empty<p>Sin estados anuales registrados.</p>@endforelse
<h2>Historial anual de rendimiento</h2>
@forelse ($history as $record)<div class="record"><h3>{{ $record->year }}</h3>
@foreach (['Ranking nacional' => 'national_ranking', 'Ranking internacional' => 'international_ranking', 'Logros deportivos' => 'achievements', 'Resultados' => 'results', 'Oro' => 'gold_medals', 'Plata' => 'silver_medals', 'Bronce' => 'bronze_medals'] as $label => $field)<p><strong>{{ $label }}:</strong></p><p class="text">{{ $record->$field ?? 'Sin registrar' }}</p>@endforeach
</div>@empty<p>Sin historial anual de rendimiento registrado.</p>@endforelse
<h2>Selecciones y preselecciones</h2>
@forelse (($memberships ?? []) as $membership)<p>{{ $membership->team->name }} · {{ $membership->joined_on?->format('d/m/Y') ?? 'Ingreso sin fecha informada' }} · {{ $membership->left_on?->format('d/m/Y') ?? 'Membresía abierta' }}</p>@empty<p>Sin membresías registradas.</p>@endforelse
<h2>Resultados de eventos</h2>
@forelse (($eventResults ?? []) as $result)<div class="record"><h3>{{ $result['event'] }} · {{ $result['trial'] }}</h3><p>{{ $result['participation_kind'] === 'team' ? 'Logro colectivo' : 'Participación individual' }}: {{ $result['entry'] }}</p><p>{{ $result['phase'] }} · Posición: {{ $result['position'] ?? 'Sin registrar' }} · Marca: {{ $result['mark'] ?? 'Sin registrar' }} {{ $result['unit'] }} · Medalla: {{ $result['medal'] ?? 'Sin registrar' }}</p><p>{{ $result['notes'] }}</p></div>@empty<p>Sin resultados vinculados.</p>@endforelse
@if ($identification)
<h2>Identificación y documentos</h2><p><strong>Tipo de identificación:</strong> {{ $identification['type_label'] }}</p>@if ($identification['identification_type'] === 'identity')<p><strong>Número de cédula:</strong> {{ $identification['identity_number'] ?? 'Sin registrar' }}</p>@endif
@forelse ($identification['documents'] as $document)<p>{{ $identification['document_types'][$document['type']] ?? 'Documento' }}: {{ $document['name'] }}</p>@empty<p>No hay archivos registrados.</p>@endforelse
@endif
</body></html>
