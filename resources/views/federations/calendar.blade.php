<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Calendario {{ $federation->acronym }} {{ $report['year'] }}</title>
<style>
@page {margin:12mm;}
body {font-family:"DejaVu Sans",sans-serif;font-size:7pt;color:#171717;}
h1 {font-size:16pt;} h2 {font-size:12pt;page-break-after:avoid;}
header {text-align:center;}
table {border-collapse:collapse;width:100%;table-layout:fixed;}
th,td {border:1px solid #ccc;padding:4px;vertical-align:top;word-wrap:break-word;}
th {background:#eee;}
thead {display:table-header-group;}
tr {page-break-inside:avoid;}
.record {border-top:1px solid #ccc;margin-top:10px;padding-top:6px;}
.note {font-size:8pt;color:#555;}
footer {position:fixed;bottom:-7mm;text-align:right;font-size:7pt;}
.page:after {content:counter(page);}
</style>
</head>
<body>
<footer>{{ $federation->acronym }} · Calendario {{ $report['year'] }} · Página <span class="page"></span></footer>
<header>
@include('reports.branding')
<h1>Calendario federativo {{ $report['year'] }}</h1>
<p>{{ $federation->name }} · {{ $report['month'] ? 'Mes '.$report['month'] : 'Todo el año' }}</p>
</header>
<p class="note">Las fechas tentativas y pendientes se indican expresamente. Los anexos incluyen información registrada; un espacio vacío no certifica ausencia de resultados. Los gastos se presentan por naturaleza y moneda, sin sumar transferencias del IND.</p>
@foreach ($report['sections'] as $section)
<h2>{{ $section['title'] }}</h2>
@if (count($section['headers']) <= 11)
<table>
<thead><tr>
@foreach ($section['headers'] as $heading)
<th>{{ $heading }}</th>
@endforeach
</tr></thead>
<tbody>
@if (count($section['rows']) === 0)
<tr><td colspan="{{ count($section['headers']) }}">Sin registros.</td></tr>
@endif
@foreach ($section['rows'] as $row)
<tr>
@foreach ($row as $value)
<td>{{ $value ?? 'Sin registrar' }}</td>
@endforeach
</tr>
@endforeach
</tbody>
</table>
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
