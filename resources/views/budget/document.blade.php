<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Solvencia {{ $allocation->reference }}</title>
    <style>
        @page { size: A4 portrait; margin: 10mm; }
        body { font-family: "DejaVu Sans", sans-serif; font-size: 8pt; color: #171717; line-height: 1.15; margin: 0; }
        article { max-width: 186mm; margin: 0 auto; }
        header { text-align: center; }
        h1 { font-size: 12pt; margin: 4px 0; }
        h2 { font-size: 10pt; margin: 8px 0 4px; }
        p { margin: 4px 0; }
        .muted { font-size: 8pt; }
        .notice { border: 1px solid #444; padding: 4px; text-align: center; font-weight: bold; }
        table { width: 100%; border-collapse: collapse; table-layout: fixed; margin-top: 8px; }
        td { border: 1px solid #555; padding: 3px; vertical-align: top; word-wrap: break-word; }
        .signatures td { width: 33.33%; text-align: center; }
        .signature-space td { height: 22mm; }
        .analyst { margin-top: 14mm; width: 65%; border-top: 1px solid #555; text-align: center; }
        footer { margin-top: 2mm; font-size: 8pt; }
        .toolbar { text-align: right; margin: 16px auto; max-width: 186mm; }
        .toolbar button, .toolbar a { display: inline-block; padding: 8px 12px; border: 1px solid #bbb; border-radius: 5px; background: white; color: #171717; font: inherit; cursor: pointer; text-decoration: none; }
        @media screen { body { background: #eee; padding: 16px; } article { background: white; padding: 24px; } }
        @media print { .toolbar { display: none; } body { background: white; padding: 0; } article { padding: 0; } }
    </style>
</head>
<body>
@php
    // Bound printed text and break long identifiers without changing stored values.
    $wrap = fn ($value) => preg_replace_callback('/\S{25,}/u', fn ($match) => implode("\u{200B}", mb_str_split($match[0], 24)), preg_replace('/\s+/u', ' ', $value ?? 'Sin registrar'));
@endphp
@if (! $pdf)
    <div class="toolbar"><a href="{{ route('budget.pdf', $allocation) }}">Descargar PDF</a> <button type="button" onclick="window.print()">Imprimir</button></div>
@endif
<article>
    <header>
        @include('reports.branding')
        <h1>Instituto Nicaragüense de Deportes</h1>
        <p>División Administrativa Financiera</p>
        <h2>Solvencia financiera para federaciones deportivas nacionales</h2>
        <p class="notice">Formato para firma · pendiente de validación</p>
        <p>{{ $allocation->reference }} · {{ $statuses[$allocation->status] }} · Fecha de emisión: {{ $allocation->issued_on->format('d/m/Y') }}</p>
    </header>
    @if ($allocation->is_simulated)<p class="notice">DEMOSTRACIÓN · asignación simulada</p>@endif
    @if ($allocation->status === 'cancelled')<p class="notice">CANCELADO · movimiento sin vigencia</p>@endif
    <p><strong>Extendida a favor de:</strong> {{ $wrap($allocation->federation->name) }} ({{ $wrap($allocation->federation->acronym) }})</p>
    <p class="muted">Documento preparado para revisión y firma de los responsables. La recepción de la asignación no certifica solvencia financiera.</p>
    <table>
        <tr><td style="width:42%"><strong>Mes rendido por la FDN:</strong> {{ $allocation->rendered_month && $allocation->rendered_year ? $months[$allocation->rendered_month].' '.$allocation->rendered_year : 'Sin registrar' }}<br>
            <strong>Monto rendido:</strong> {{ $allocation->rendered_amount === null ? 'Sin registrar' : ($allocation->currency === 'USD' ? 'US$ ' : 'C$ ').$allocation->rendered_amount }}<br>
            <strong>No. de cheque:</strong> {{ $wrap($allocation->check_number) }}<br>
            <strong>No. de transferencia:</strong> {{ $wrap($allocation->transfer_number) }}</td>
            <td><strong>Banco:</strong> {{ $wrap($allocation->bank_name) }}<br>
            <strong>Cuenta destino:</strong> {{ $wrap($allocation->destination_account) }}<br>
            <strong>Titular:</strong> {{ $wrap($allocation->account_holder) }}</td></tr>
        @foreach (['Concepto' => 'concept', 'Observaciones' => 'observations'] as $label => $field)
            @php($text = preg_replace('/\s+/u', ' ', $allocation->$field ?? 'Sin registrar'))
            <tr><td colspan="2"><strong>{{ $label }}:</strong> {{ $wrap(mb_substr($text, 0, 300)) }}@if(mb_strlen($text) > 300)… <em>(Resumen; texto completo en el sistema)</em>@endif</td></tr>
        @endforeach
        <tr><td colspan="2"><strong>Nueva asignación de fondos: {{ $allocation->currency === 'USD' ? 'US$' : 'C$' }} {{ $allocation->amount }} · {{ $months[$allocation->period_month] }} {{ $allocation->period_year }}</strong> · Moneda: {{ $allocation->currency }}
        @if($allocation->exchange_rate)<br>Tipo de cambio aplicado: 1 USD = C$ {{ $allocation->exchange_rate }}@endif</td></tr>
    </table>
    <table class="signatures">
        <tr>@foreach (['División Administrativa Financiera', 'División de Planificación', 'Coordinación de Seguimiento a Federaciones Deportivas Nacionales'] as $label)<td>{{ $label }}</td>@endforeach</tr>
        <tr>@foreach (['daf_responsible', 'planning_responsible', 'federation_followup_responsible'] as $field)<td>{{ $wrap($allocation->$field) }}</td>@endforeach</tr>
        <tr class="signature-space"><td>Firma y sello</td><td>Firma y sello</td><td>Firma y sello</td></tr>
    </table>
    <div class="analyst">{{ $wrap($allocation->accounting_analyst) }}<br><strong>Analista contable FDN</strong></div>
    <footer>Original: FDN<br>Copia: División Administrativa Financiera</footer>
</article>
@if (! $pdf)
    <script>window.addEventListener('load', () => window.print());</script>
@endif
</body>
</html>
