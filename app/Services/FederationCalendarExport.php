<?php

namespace App\Services;

use App\Models\Competition;
use App\Models\Federation;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Spreadsheet;

class FederationCalendarExport
{
    public const TITLES = ['calendar' => 'Calendario federativo', 'participants' => 'Participantes', 'results' => 'Resultados', 'expenses' => 'Gastos'];

    public function build(Federation $federation, string $from, string $to, array $includes, ?string $name = null, ?string $status = null): array
    {
        if (count($includes) > 1 || array_diff($includes, ['participants', 'results', 'expenses'])) {
            throw ValidationException::withMessages(['include' => 'Selecciona un solo tipo de reporte.']);
        }
        $type = array_values($includes)[0] ?? 'calendar';
        $events = $federation->competitions()->inDateRange($from, $to)->titleContains($name)->when($status, fn ($q, $status) => $q->where('status', $status))
            ->orderByRaw('CASE WHEN scheduled_on IS NULL THEN 1 ELSE 0 END')->orderBy('scheduled_on')->orderBy('id')->get();
        $events->load(match ($type) {
            'calendar' => ['categories.base', 'trials.category', 'trials.modality'],
            'participants' => ['participants'],
            'results' => ['trials.category', 'trials.modality', 'trials.entries.results.recognizedParticipant', 'trials.entries.members.participant'],
            'expenses' => ['expenses.allocation'],
        });
        $sections = [];
        if ($type === 'calendar') {
            $sections = [
                ['title' => 'Calendario', 'headers' => ['Nombre de la actividad', 'Fecha', 'Estado de la actividad', 'Tipo de actividad', 'Sede', 'Lugar', 'Categorías y tipos', 'Tipos de competencia', 'Notas', 'Motivo del cambio'],
                    'rows' => $events->map(fn ($event) => [
                        $event->title, $this->activityDate($event), Competition::STATUSES[$event->status], Competition::KINDS[$event->activity_kind],
                        $event->venue, $event->location, $this->categories($event),
                        collect($event->typeCodes())->filter(fn ($type) => isset(Competition::TYPES[$type]))->map(fn ($type) => Competition::TYPES[$type])->implode(' · ') ?: null,
                        $event->planning_notes, $event->change_reason,
                    ])->all()],
            ];
        }
        if ($type === 'participants') {
            $sections[] = ['title' => 'Participantes', 'headers' => ['Actividad', 'Nombre', 'Afiliación', 'Función', 'Participación'],
                'rows' => $events->flatMap(fn ($event) => $event->participants->map(fn ($participant) => [$event->title, $participant->name, $participant->affiliation, $participant->role,
                    ['called' => 'Convocado', 'participated' => 'Participó', 'withdrawn' => 'Retirado'][$participant->status]]))->all()];
        }
        if ($type === 'results') {
            $rows = [];
            foreach ($events as $event) {
                foreach ($event->trials as $trial) {
                    foreach ($trial->entries as $entry) {
                        foreach ($entry->results as $result) {
                            $rows[] = [$event->title, $trial->name, $trial->category?->name, $trial->modality?->name, $trial->participation_kind === 'team' ? 'Equipo' : 'Individual',
                                $entry->name, $entry->members->pluck('name')->implode(' · '), $result->recognizedParticipant?->name,
                                $result->phase, $result->attempt, $result->position, $result->mark, $result->unit, $result->score, $result->opponent_score,
                                $result->opponent, $result->opponent_representation, $result->outcome, $result->is_final ? 'Final' : 'Intermedio',
                                ['gold' => 'Oro', 'silver' => 'Plata', 'bronze' => 'Bronce'][$result->medal] ?? null, $result->notes];
                        }
                    }
                }
            }
            $sections[] = ['title' => 'Resultados', 'headers' => ['Actividad', 'Prueba', 'Categoría', 'Modalidad', 'Participación', 'Atleta o equipo', 'Integrantes', 'Reconocimiento individual', 'Fase', 'Intento', 'Posición', 'Marca', 'Unidad', 'Puntuación', 'Puntuación rival', 'Rival', 'Representación rival', 'Desenlace', 'Resultado', 'Medalla', 'Observaciones'], 'rows' => $rows];
        }
        if ($type === 'expenses') {
            $sections[] = ['title' => 'Gastos', 'headers' => ['Actividad', 'Concepto', 'Importe', 'Moneda', 'Naturaleza', 'Observaciones', 'Asignación', 'Financiación', 'Estado', 'Simulación'],
                'rows' => $events->flatMap(fn ($event) => $event->expenses->map(fn ($expense) => [$event->title, $expense->concept, $expense->amount, $expense->currency, $expense->kind === 'executed' ? 'Ejecutado' : 'Presupuestado', $expense->notes, $expense->allocation?->reference, ['linked' => 'Vinculado', 'pending' => 'Pendiente de vinculación', 'not_applicable' => 'Sin consumo de presupuesto'][$expense->funding_status] ?? $expense->funding_status, $expense->voided_at ? 'Anulado' : 'Vigente', $event->is_simulated ? 'Datos simulados' : 'No']))->all()];
            $sections[] = ['title' => 'Financiación de gastos', 'headers' => ['Actividad', 'Financiación y moneda', 'Importe'],
                'rows' => $events->flatMap(fn ($event) => collect(app(EventExpenseFunding::class)->eventTotals($event))->map(fn ($amount, $kind) => [$event->title, (str_starts_with($kind, 'linked_') ? 'Vinculado' : 'Pendiente').' · '.substr($kind, -3), $amount]))->all()];
            $sections[] = ['title' => 'Totales de gastos', 'headers' => ['Actividad', 'Naturaleza y moneda', 'Importe'],
                'rows' => $events->flatMap(fn ($event) => collect(app(CompetitionRecords::class)->expenseTotals($event))->map(fn ($amount, $kind) => [$event->title, (str_starts_with($kind, 'executed_') ? 'Ejecutado' : 'Presupuestado').' · '.substr($kind, -3), $amount]))->all()];
        }

        return ['type' => $type, 'title' => self::TITLES[$type], 'note' => match ($type) {
            'calendar' => 'La fecha muestra el día o intervalo registrado. Las actividades sin fecha figuran como Por confirmar.',
            'participants' => 'Participantes registrados en las actividades seleccionadas.',
            'results' => 'Resultados individuales y colectivos registrados en las actividades seleccionadas.',
            'expenses' => 'Gastos por naturaleza y moneda, sin sumar transferencias del IND. Incluye financiación y totales de gastos.',
        }, 'from' => $from, 'to' => $to, 'period_label' => Carbon::parse($from)->format('d/m/Y').' – '.Carbon::parse($to)->format('d/m/Y'), 'sections' => $sections];
    }

    private function activityDate(Competition $event): string
    {
        if (! $event->scheduled_on) {
            return 'Por confirmar';
        }

        return $event->scheduled_on->format('d/m/Y').($event->ends_on && ! $event->ends_on->isSameDay($event->scheduled_on) ? ' – '.$event->ends_on->format('d/m/Y') : '');
    }

    private function categories(Competition $event): ?string
    {
        if ($event->categories->isNotEmpty()) {
            return $event->categories->toBase()->map(function ($category) {
                $details = array_filter([
                    $category->type_label,
                    ['female' => 'Femenino', 'male' => 'Masculino', 'mixed' => 'Mixto'][$category->sex] ?? null,
                    $category->branch,
                    $category->min_age !== null || $category->max_age !== null ? ($category->min_age ?? '—').'–'.($category->max_age ?? '—').' años' : null,
                ], fn ($value) => filled($value));

                return implode(' · ', array_filter([
                    $category->base?->name ?? $category->name,
                    $category->base?->discipline ?? $category->discipline,
                    implode(' · ', $details) ?: 'Sin especificar',
                ], fn ($value) => filled($value)));
            })->unique()->implode("\n");
        }

        return $event->trials->toBase()->map(fn ($trial) => trim(($trial->category?->name ?? '').' '.($trial->modality?->name ?? '')))->filter()->unique()->implode(' · ') ?: $event->category_notes;
    }

    public function excel(Federation $federation, array $report): Spreadsheet
    {
        $book = new Spreadsheet;
        $book->getProperties()->setTitle($report['title'].' · '.$federation->acronym.' · '.$report['period_label']);
        foreach ($report['sections'] as $index => $section) {
            $sheet = $index === 0 ? $book->getActiveSheet() : $book->createSheet();
            $sheet->setTitle($section['title']);
            $rows = [...array_fill(0, ReportBranding::TABLE_HEADER_ROW - 1, []), $section['headers'], ...array_values($section['rows'])];
            foreach ($rows as $r => $values) {
                foreach ($values as $c => $value) {
                    $sheet->setCellValueExplicit([$c + 1, $r + 1], $value ?? 'Sin registrar', is_int($value) ? DataType::TYPE_NUMERIC : DataType::TYPE_STRING);
                }
            }
            $sheet->getStyle($sheet->calculateWorksheetDimension())->getAlignment()->setWrapText(true)->setVertical('top');
            foreach ($sheet->getColumnIterator() as $column) {
                $sheet->getColumnDimension($column->getColumnIndex())->setWidth(24);
            }
            $sheet->getColumnDimension('A')->setWidth(55);
            if ($section['title'] === 'Calendario') {
                foreach (['A' => 55, 'B' => 28, 'C' => 24, 'D' => 24, 'E' => 24, 'F' => 28, 'G' => 52, 'H' => 36, 'I' => 70, 'J' => 48] as $column => $width) {
                    $sheet->getColumnDimension($column)->setWidth($width);
                }
            }
            app(ReportBranding::class)->excel($sheet, $federation, $report['title'], 'Período: '.$report['period_label'], count($section['headers']), $report['note']);
        }
        $book->setActiveSheetIndex(0);

        return $book;
    }
}
