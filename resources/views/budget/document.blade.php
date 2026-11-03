<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Asignación {{ $allocation->reference }}</title>
    <style>
        @page { size: A4; margin: 18mm; }
        body { font-family: "DejaVu Sans", sans-serif; font-size: 10pt; color: #171717; line-height: 1.5; margin: 0; }
        article { max-width: 175mm; margin: 0 auto; }
        header { text-align: center; border-bottom: 1px solid #bbb; padding-bottom: 14px; }
        header img { width: 85px; height: auto; }
        h1 { font-size: 15pt; margin: 10px 0 4px; }
        h2 { font-size: 12pt; margin: 15px 0 8px; }
        p { margin: 5px 0; overflow-wrap: anywhere; }
        .muted { color: #555; font-size: 9pt; }
        .field { margin: 10px 0; }
        .label { font-weight: bold; }
        .text { white-space: pre-wrap; overflow-wrap: anywhere; word-wrap: break-word; }
        .amount { border: 1px solid #bbb; padding: 12px; margin: 15px 0; page-break-inside: avoid; }
        .amount strong { font-size: 20pt; }
        .responsibles { width: 100%; border-collapse: collapse; margin-top: 18px; table-layout: fixed; }
        .responsibles td { width: 33.33%; border: 1px solid #bbb; padding: 10px; vertical-align: top; text-align: center; word-wrap: break-word; }
        .event { border-top: 1px solid #ddd; padding: 7px 0; }
        .toolbar { text-align: right; margin: 16px auto; max-width: 175mm; }
        .toolbar button, .toolbar a { display: inline-block; padding: 8px 12px; border: 1px solid #bbb; border-radius: 5px; background: white; color: #171717; font: inherit; cursor: pointer; text-decoration: none; }
        @media screen { body { background: #eee; padding: 16px; } article { background: white; padding: 24px; } }
        @media print { .toolbar { display: none; } body { background: white; padding: 0; } article { padding: 0; } }
    </style>
</head>
<body>
@if (! $pdf)
    <div class="toolbar"><a href="{{ route('budget.pdf', $allocation) }}">Descargar PDF</a> <button type="button" onclick="window.print()">Imprimir</button></div>
@endif
<article>
    <header>
        @include('reports.branding')
        <h1>Instituto Nicaragüense de Deportes</h1>
        <p>División Administrativa Financiera</p>
        <h2>Asignación presupuestaria para federación deportiva</h2>
        <p>{{ $allocation->reference }} · {{ $statuses[$allocation->status] }}</p>
    </header>
    <div class="field"><span class="label">Extendida a favor de:</span> {{ $allocation->federation->name }} ({{ $allocation->federation->acronym }})</div>
    <div class="field"><span class="label">Fecha de emisión:</span> {{ $allocation->issued_on->format('d/m/Y') }}</div>
    <div class="field"><span class="label">Período de la asignación:</span> {{ $months[$allocation->period_month] }} {{ $allocation->period_year }}</div>
    <div class="field"><span class="label">Mes rendido por la FDN:</span> {{ $allocation->rendered_month && $allocation->rendered_year ? $months[$allocation->rendered_month].' '.$allocation->rendered_year : 'Sin registrar' }}</div>
    <div class="field"><span class="label">Monto de la asignación del período rendido:</span> {{ $allocation->rendered_amount === null ? 'Sin registrar' : ($allocation->currency === 'USD' ? 'US$ ' : 'C$ ').$allocation->rendered_amount }}</div>
    @foreach (['Número de cheque' => 'check_number', 'Número de transferencia' => 'transfer_number', 'Banco' => 'bank_name', 'Cuenta destino' => 'destination_account', 'Titular' => 'account_holder'] as $label => $field)
        <div class="field"><span class="label">{{ $label }}:</span> <span class="text">{{ $allocation->$field ?? 'Sin registrar' }}</span></div>
    @endforeach
    <h2>Observaciones</h2>
    <p class="text">{{ $allocation->observations ?? 'Sin observaciones' }}</p>
    @if ($allocation->is_simulated)<p><strong>DEMOSTRACIÓN · asignación simulada</strong></p>@endif
    <p>Consumo vinculado: {{ $expenseFunding['consumed'] }} {{ $allocation->currency }} · Saldo disponible: {{ $expenseFunding['available'] }} {{ $allocation->currency }}</p>
    <h2>Concepto</h2>
    <p class="text">{{ $allocation->concept }}</p>
    @if($allocation->exchange_rate)
        <p>Tipo de cambio aplicado: 1 USD = C$ {{ $allocation->exchange_rate }}. Monto, cargos y saldo en {{ $allocation->currency }}.</p>
    @endif
    <div class="amount">
        <p>Nueva asignación de fondos · {{ $months[$allocation->period_month] }} {{ $allocation->period_year }}</p>
        <strong>{{ $allocation->currency === 'USD' ? 'US$' : 'C$' }} {{ $allocation->amount }}</strong>
    </div>
    <table class="responsibles"><tr>
        @foreach (['División Administrativa Financiera' => 'daf_responsible', 'División de Planificación' => 'planning_responsible', 'Coordinación de Seguimiento a Federaciones Deportivas Nacionales' => 'federation_followup_responsible'] as $label => $field)
            <td><p class="label">{{ $label }}</p><p class="text">{{ $allocation->$field ?? 'Responsable sin registrar' }}</p><p class="muted">Responsable informado</p></td>
        @endforeach
    </tr></table>
    <div class="field"><span class="label">Analista contable FDN:</span> {{ $allocation->accounting_analyst ?? 'Sin registrar' }}</div>
    <div class="field"><span class="label">Movimiento creado por:</span> {{ $allocation->creator->name }} · {{ $allocation->created_at->copy()->setTimezone(\App\Support\InstitutionalDate::TIMEZONE)->format('d/m/Y H:i P') }}</div>
    @if ($allocation->accepted_at)
        <div class="field"><span class="label">Recepción registrada por:</span> {{ $allocation->recipient?->name ?? 'Sin registrar' }} · {{ $allocation->accepted_at->copy()->setTimezone(\App\Support\InstitutionalDate::TIMEZONE)->format('d/m/Y H:i P') }}</div>
    @endif
    <h2>Historial del movimiento</h2>
    @foreach ($allocation->events as $event)
        <div class="event">
            <p class="label">{{ $event->from_status ? $statuses[$event->from_status].' → ' : '' }}{{ $statuses[$event->to_status] }}</p>
            <p class="muted">{{ $event->user?->name ?? 'Sin registrar' }} · {{ $event->created_at->copy()->setTimezone(\App\Support\InstitutionalDate::TIMEZONE)->format('d/m/Y H:i P') }}</p>
            @if ($event->observations)<p class="text">{{ $event->observations }}</p>@endif
        </div>
    @endforeach
</article>
@if (! $pdf)
    <script>window.addEventListener('load', () => window.print());</script>
@endif
</body>
</html>
