<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Calendario {{ $federation->acronym }} {{ $report['period_label'] }}</title>
<style>
@page {margin:12mm;}
body {font-family:"DejaVu Sans",sans-serif;font-size:7pt;color:#171717;}
h1 {font-size:16pt;} h2 {font-size:12pt;page-break-after:avoid;}
header {text-align:center;}
table {border-collapse:collapse;width:100%;table-layout:fixed;}
th,td {border:1px solid #ccc;padding:4px;vertical-align:top;word-wrap:break-word;white-space:pre-line;}
th {background:#eee;}
thead {display:table-header-group;}
tr {page-break-inside:avoid;}
.record {border-top:1px solid #ccc;margin-top:10px;padding-top:6px;}
.note {font-size:8pt;color:#555;}
.calendar-detail h3,.calendar-detail h4 {page-break-after:avoid;}
.extended-value {white-space:pre-line;word-wrap:break-word;}
footer {position:fixed;bottom:-7mm;text-align:right;font-size:7pt;}
.page:after {content:counter(page);}
</style>
</head>
<body>
<footer>{{ $federation->acronym }} · Calendario {{ $report['period_label'] }} · Página <span class="page"></span></footer>
<header>
@include('reports.branding')
<h1>Calendario federativo</h1>
<p>{{ $federation->name }} · {{ $report['period_label'] }}</p>
</header>
<p class="note">La fecha muestra el día o intervalo registrado. Las actividades sin fecha figuran como Por confirmar. Los anexos incluyen información registrada; un espacio vacío no certifica ausencia de resultados. Los gastos se presentan por naturaleza y moneda, sin sumar transferencias del IND.</p>
@foreach ($report['sections'] as $section)
<h2>{{ $section['title'] }}</h2>
@if (count($section['headers']) <= 11)
@php($extendedFields = [])
<table>
<thead><tr>
@foreach ($section['headers'] as $column => $heading)
<th @if ($section['title'] === 'Calendario') style="width:{{ [15, 9, 7, 7, 7, 7, 13, 10, 15, 10][$column] }}%;padding-left:0;padding-right:0;" @endif>{{ $heading }}</th>
@endforeach
</tr></thead>
<tbody>
@if (count($section['rows']) === 0)
<tr><td colspan="{{ count($section['headers']) }}">Sin registros.</td></tr>
@endif
@foreach ($section['rows'] as $rowIndex => $row)
<tr>
@foreach ($row as $column => $value)
@if ($section['title'] === 'Calendario' && (mb_strlen((string) $value) > 600 || substr_count((string) $value, "\n") > 8))
@php($extendedFields[$rowIndex][$column] = $value)
<td>Ver detalle {{ $rowIndex + 1 }}.</td>
@else
<td>{{ $value ?? 'Sin registrar' }}</td>
@endif
@endforeach
</tr>
@endforeach
</tbody>
</table>
@foreach ($extendedFields as $rowIndex => $fields)
<div class="calendar-detail">
<h3>Detalle {{ $rowIndex + 1 }} · {{ $section['rows'][$rowIndex][0] }}</h3>
@foreach ($fields as $column => $value)
<h4>{{ $section['headers'][$column] }}</h4>
<div class="extended-value">{{ $value }}</div>
@endforeach
</div>
@endforeach
@else
@if (count($section['rows']) === 0)
<p>Sin registros.</p>
@endif
@foreach ($section['rows'] as $row)
<div class="record">
<strong>{{ $row[0] }}</strong>
<table>
<thead><tr><th>Dato</th><th>Información</th></tr></thead>
<tbody>
@foreach ($section['headers'] as $index => $heading)
@if ($index > 0)
<tr><td>{{ $heading }}</td><td>{{ $row[$index] ?? 'Sin registrar' }}</td></tr>
@endif
@endforeach
</tbody>
</table>
</div>
@endforeach
@endif
@endforeach
</body>
</html>
