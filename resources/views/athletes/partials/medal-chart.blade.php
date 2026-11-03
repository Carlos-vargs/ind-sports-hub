@if ($block['image'])
<img class="bar-chart" src="{{ $block['image'] }}" alt="Medallas manuales por año">
@else
<p class="empty">Sin cantidades conocidas en estos años.</p>
@endif
<table class="data-table medal-table"><thead><tr><th>Año</th>@foreach (\App\Services\AthletePdfReport::MEDALS as [$label, $color])<th><span class="swatch" style="background:{{ $color }}"></span>{{ $label }}</th>@endforeach</tr></thead><tbody>
@foreach ($block['rows'] as $row)<tr><td>{{ $row['year'] }}</td>@foreach (\App\Services\AthletePdfReport::MEDALS as $key => $style)<td>{{ $row[$key] === null ? 'Sin registrar' : number_format($row[$key], 0, ',', '.') }}</td>@endforeach</tr>@endforeach
</tbody></table>
