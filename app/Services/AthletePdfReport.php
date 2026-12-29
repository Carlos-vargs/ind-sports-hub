<?php

namespace App\Services;

use App\Support\InstitutionalDate;

class AthletePdfReport
{
    public const MEDALS = ['gold_medals' => ['Oro', '#F59B32'], 'silver_medals' => ['Plata', '#272622'], 'bronze_medals' => ['Bronce', '#7893A3']];

    public function build(array $data): array
    {
        $history = collect($data['history']);
        $seasons = collect($data['seasons']);
        $years = $seasons->pluck('year')->merge($history->pluck('year'))->merge(collect($data['eventResults'] ?? [])->pluck('year'))->unique()->sort()->values();
        $annual = $history->groupBy('year')->sortKeysDesc()->map(function ($records, $year) {
            $row = ['year' => (int) $year, 'incomplete' => false];
            foreach (self::MEDALS as $key => $style) {
                $known = $records->pluck($key)->filter(fn ($value) => $value !== null);
                $row[$key] = $known->isEmpty() ? null : (int) $known->sum();
                $row['incomplete'] = $row['incomplete'] || $known->count() !== $records->count();
            }

            return $row;
        })->values();
        $states = [
            ['label' => 'Activos', 'value' => $seasons->where('status', 'active')->count(), 'color' => '#F59B32'],
            ['label' => 'Inactivos', 'value' => $seasons->where('status', 'inactive')->count(), 'color' => '#272622'],
            ['label' => 'Sin estado registrado', 'value' => $seasons->whereNull('status')->count(), 'color' => '#7893A3'],
        ];
        $known = $annual->contains(fn ($row) => collect(array_keys(self::MEDALS))->contains(fn ($key) => $row[$key] !== null));

        return [
            'generated_at' => now(InstitutionalDate::TIMEZONE)->format('d/m/Y H:i').' (UTC−06:00)',
            'coverage' => $years->isEmpty() ? 'Sin historial fechado' : ($years->first() === $years->last() ? (string) $years->first() : $years->first().'–'.$years->last()),
            'season_years' => $seasons->pluck('year')->unique()->count(),
            'season_count' => $seasons->count(),
            'manual_total' => $known ? $annual->sum(fn ($row) => array_sum(array_intersect_key($row, self::MEDALS))) : null,
            'incomplete' => $annual->contains('incomplete', true),
            'states' => $states,
            'donut' => $seasons->isEmpty() ? null : app(AnnualReportPdfCharts::class)->donut($states, $seasons->count(), 'Registros'),
            'medal_blocks' => $annual->chunk(8)->map(function ($rows) {
                $rows = $rows->reverse()->values()->all();

                return ['rows' => $rows, 'image' => $this->bars($rows)];
            })->values()->all(),
            'seasons_by_year' => $seasons->groupBy('year')->sortKeysDesc(),
            'history_by_year' => $history->groupBy('year')->sortKeysDesc(),
        ];
    }

    private function bars(array $rows): ?string
    {
        if (! collect($rows)->contains(fn ($row) => collect(array_keys(self::MEDALS))->contains(fn ($key) => $row[$key] !== null))) {
            return null;
        }
        $max = max(1, ...array_map(fn ($row) => array_sum(array_intersect_key($row, self::MEDALS)), $rows));
        $svg = '<line x1="24" y1="160" x2="416" y2="160" stroke="#DEDAD2"/>';
        foreach ($rows as $index => $row) {
            $step = 392 / count($rows);
            $x = 24 + $index * $step + $step * .2;
            $y = 160;
            foreach (self::MEDALS as $key => [$label, $color]) {
                $height = ($row[$key] ?? 0) / $max * 120;
                $y -= $height;
                $svg .= '<rect x="'.$this->number($x).'" y="'.$this->number($y).'" width="'.$this->number($step * .6).'" height="'.$this->number($height).'" fill="'.$color.'"/>';
            }
            $center = $this->number($x + $step * .3);
            $total = array_sum(array_intersect_key($row, self::MEDALS));
            $value = collect(array_keys(self::MEDALS))->every(fn ($key) => $row[$key] === null) ? 's/d' : (string) $total;
            $svg .= '<text x="'.$center.'" y="'.$this->number($y - 8).'" text-anchor="middle" font-size="12">'.$value.'</text>';
            $svg .= '<text x="'.$center.'" y="180" text-anchor="middle" font-size="11">'.$row['year'].'</text>';
        }

        return 'data:image/svg+xml;base64,'.base64_encode('<svg xmlns="http://www.w3.org/2000/svg" width="440" height="200" viewBox="0 0 440 200"><g font-family="DejaVu Sans" fill="#272622">'.$svg.'</g></svg>');
    }

    private function number(float $value): string
    {
        return number_format($value, 3, '.', '');
    }
}
