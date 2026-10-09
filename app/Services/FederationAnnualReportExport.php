<?php

namespace App\Services;

use App\Models\Federation;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Spreadsheet;

class FederationAnnualReportExport
{
    public function summary(array $report): array
    {
        return [
            ['Atletas registrados en el período', $report['reported_athletes_count']],
            ['Atletas activos', $report['active_athletes_count']],
            ['Atletas inactivos', $report['inactive_athletes_count']],
            ['Estado desconocido', $report['unknown_status_count']],
            ['Alto rendimiento confirmado', $report['high_performance_athletes_count']],
            ['Alto rendimiento con logros', $report['high_performance_with_achievements_count']],
            ['Alto rendimiento sin registrar', $report['unknown_high_performance_count']],
            ['Medallas de oro', $report['medals']['gold_medals']],
            ['Medallas de plata', $report['medals']['silver_medals']],
            ['Medallas de bronce', $report['medals']['bronze_medals']],
            ['Total de medallas registradas', $report['medals']['total']],
            ['Registros con medallas incompletas', $report['medals']['records_with_unknown_medals']],
            ['Selecciones nacionales', $report['national_teams_count']],
            ['Eventos nacionales', $report['national_events_count']],
            ['Eventos internacionales', $report['international_events_count']],
            ['Ranking nacional federativo', $report['national_ranking']],
            ['Ranking internacional federativo', $report['international_ranking']],
            ['Presupuesto aceptado (NIO · C$)', $report['accepted_budget']],
            ['Presupuesto aceptado (USD · US$)', $report['accepted_budget_usd']],
            ...collect($report['expense_funding'] ?? [])->map(fn ($value, $key) => [['consumed' => 'Consumo de asignaciones del período', 'available' => 'Saldo de asignaciones del período', 'executed' => 'Ejecutado en eventos del año', 'pending' => 'Ejecutado pendiente de vinculación'][explode('_', $key)[0]].' · '.substr($key, -3), $value])->values()->all(),
        ];
    }

    public function notes(array $report): array
    {
        $notes = [
            'Consolidado desde el historial deportivo, las competencias registradas y las asignaciones aceptadas.',
            'Las medallas incluyen premios finales registrados y declaraciones no vinculadas. Cada medalla colectiva cuenta una vez; las declaraciones vinculadas se excluyen para evitar duplicados.',
            'El presupuesto incluye solo asignaciones aceptadas del año. Excluye pendientes y canceladas; las monedas se presentan por separado sin conversión.',
            'Los eventos actuales provienen del calendario; los indicadores históricos provienen de la plantilla o del registro legado. Sin información estructurada no equivale a cero.',
        ];
        if (! $report['has_history']) {
            $notes[] = 'No hay historial deportivo estructurado para este año. Los ceros muestran registros disponibles y no certifican ausencia de actividad.';
        }

        return $notes;
    }

    public function legacy(array $report): array
    {
        if (! $report['legacy']) {
            return [];
        }

        return array_map(fn ($field, $label) => [$label, $report['legacy'][$field] ?? 'Sin registrar'],
            ['reported_athletes_count', 'high_performance_athletes_count', 'categories', 'achievements', 'medals', 'budget'],
            ['Atletas declarados', 'Alto rendimiento declarado', 'Categorías en texto', 'Logros en texto', 'Medallas en texto', 'Presupuesto en texto']);
    }

    public function excel(Federation $federation, array $report): Spreadsheet
    {
        $book = new Spreadsheet;
        $book->getProperties()->setTitle('Informe anual '.$federation->acronym.' '.$report['year']);
        $categories = $report['categories']->map(fn ($category) => [
            $category->name, $category->discipline, $category->branch,
            ['female' => 'Femenino', 'male' => 'Masculino', 'mixed' => 'Mixto'][$category->sex] ?? null,
            $category->min_age, $category->max_age,
        ])->all();
        $achievements = $report['achievements']->map(fn ($item) => [
            $item['athlete'], $item['category'], $item['achievements'], $item['results'],
        ])->all();
        $sheets = [
            ['Resumen', ['Indicador', 'Valor'], $this->summary($report)],
            ['Categorías', ['Categoría', 'Disciplina', 'Rama', 'Sexo', 'Edad mínima', 'Edad máxima'], $categories],
            ['Logros y resultados', ['Atleta', 'Categoría', 'Logros', 'Resultados'], $achievements],
            ['Notas', ['Criterio de lectura'], array_map(fn ($note) => [$note], $this->notes($report))],
        ];
        if (count($report['event_results'] ?? [])) {
            $sheets[] = ['Resultados de eventos', ['Evento', 'Prueba', 'Categoría', 'Modalidad', 'Participación', 'Atleta o equipo', 'Integrantes', 'Reconocimiento', 'Fase', 'Posición', 'Marca', 'Unidad', 'Medalla', 'Observaciones'],
                collect($report['event_results'])->map(fn ($r) => [$r['event'], $r['trial'], $r['category'], $r['modality'], $r['participation_kind'] === 'team' ? 'Equipo' : 'Individual', $r['entry'], collect($r['members'])->pluck('name')->implode(' · '), $r['recognized'], $r['phase'], $r['position'], $r['mark'], $r['unit'], $r['medal'], $r['notes']])->all()];
        }
        if ($report['legacy']) {
            $sheets[] = ['Informe manual', ['Dato anterior (no se suma al consolidado)', 'Valor'], $this->legacy($report)];
        }
        foreach ($sheets as $index => [$title, $headers, $rows]) {
            $sheet = $index === 0 ? $book->getActiveSheet() : $book->createSheet();
            $sheet->setTitle($title);
            $contents = [['Informe deportivo anual', $report['year']], ['Federación', $federation->name], ['Siglas', $federation->acronym], [], $headers, ...$rows];
            foreach ($contents as $row => $values) {
                foreach ($values as $column => $value) {
                    $sheet->setCellValueExplicit([$column + 1, $row + 1], $value ?? 'Sin información estructurada',
                        is_int($value) ? DataType::TYPE_NUMERIC : DataType::TYPE_STRING);
                }
            }
            app(ReportBranding::class)->excel($sheet, $federation);
            $sheet->freezePane('A6');
            $sheet->setAutoFilter([1, 5, count($headers), max(5, count($contents))]);
            $sheet->getStyle('A1:B3')->getFont()->setBold(true);
            $sheet->getStyle([1, 5, count($headers), 5])->getFont()->setBold(true);
            $sheet->getStyle($sheet->calculateWorksheetDimension())->getAlignment()->setWrapText(true)->setVertical('top');
            foreach (range('A', 'F') as $column) {
                $sheet->getColumnDimension($column)->setWidth($column === 'A' ? 48 : 40);
            }
            if ($title === 'Notas') {
                $sheet->getColumnDimension('A')->setWidth(110);
            }
        }
        $book->setActiveSheetIndex(0);

        return $book;
    }
}
