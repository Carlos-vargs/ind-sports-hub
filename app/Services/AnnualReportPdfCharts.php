<?php

namespace App\Services;

class AnnualReportPdfCharts
{
    public function build(array $report): array
    {
        $total = $report['reported_athletes_count'];
        $athletes = [
            ['label' => 'Activos', 'value' => $report['active_athletes_count'], 'color' => '#F59B32'],
            ['label' => 'Inactivos', 'value' => $report['inactive_athletes_count'], 'color' => '#272622'],
            ['label' => 'Sin estado registrado', 'value' => $report['unknown_status_count'], 'color' => '#7893A3'],
        ];
        foreach ($athletes as &$item) {
            $item['percentage'] = $total > 0 ? rtrim(rtrim(number_format($item['value'] / $total * 100, 1, ',', ''), '0'), ',').'%' : null;
        }
        unset($item);
        $medals = [
            ['label' => 'Oro', 'value' => $report['medals']['gold_medals']],
            ['label' => 'Plata', 'value' => $report['medals']['silver_medals']],
            ['label' => 'Bronce', 'value' => $report['medals']['bronze_medals']],
        ];

        return [
            'athletes' => ['image' => $total > 0 ? $this->donut($athletes, $total) : null, 'items' => $athletes],
            'medals' => ['image' => $report['medals']['total'] > 0 ? $this->bars($medals) : null, 'items' => $medals],
        ];
    }

    public function donut(array $items, int $total, string $label = 'Atletas'): string
    {
        $svg = '';
        $angle = -M_PI / 2;
        foreach ($items as $item) {
            if ($item['value'] === 0) {
                continue;
            }
            $color = $item['color'];
            if ($item['value'] === $total) {
                // A full SVG arc has coincident endpoints; draw a circle instead.
                $svg .= '<circle cx="150" cy="100" r="86" fill="'.$color.'"/>';
                break;
            }
            $end = $angle + $item['value'] / $total * 2 * M_PI;
            $x1 = $this->number(150 + 86 * cos($angle));
            $y1 = $this->number(100 + 86 * sin($angle));
            $x2 = $this->number(150 + 86 * cos($end));
            $y2 = $this->number(100 + 86 * sin($end));
            $large = $end - $angle > M_PI ? 1 : 0;
            $svg .= '<path d="M150 100 L'.$x1.' '.$y1.' A86 86 0 '.$large.' 1 '.$x2.' '.$y2.' Z" fill="'.$color.'" stroke="#FFFFFF" stroke-width="2"/>';
            $angle = $end;
        }
        $svg .= '<circle cx="150" cy="100" r="56" fill="#FFFFFF"/>';
        $svg .= '<text x="150" y="103" text-anchor="middle" font-family="DejaVu Sans" font-size="24" font-weight="bold" fill="#272622">'.$total.'</text>';
        $svg .= '<text x="150" y="122" text-anchor="middle" font-family="DejaVu Sans" font-size="11" fill="#6E6A63">'.htmlspecialchars($label, ENT_XML1, 'UTF-8').'</text>';

        return $this->image($svg);
    }

    private function bars(array $items): string
    {
        $max = max(array_column($items, 'value'));
        $svg = '<line x1="18" y1="165" x2="290" y2="165" stroke="#DEDAD2"/>';
        foreach ($items as $index => $item) {
            $height = $item['value'] / $max * 130;
            $x = 40 + $index * 88;
            $y = $this->number(165 - $height);
            $svg .= '<rect x="'.$x.'" y="'.$y.'" width="48" height="'.$this->number($height).'" rx="3" fill="#F59B32"/>';
            $svg .= '<text x="'.($x + 24).'" y="'.$this->number(155 - $height).'" text-anchor="middle" font-family="DejaVu Sans" font-size="13" fill="#272622">'.$item['value'].'</text>';
            $svg .= '<text x="'.($x + 24).'" y="185" text-anchor="middle" font-family="DejaVu Sans" font-size="11" fill="#6E6A63">'.$item['label'].'</text>';
        }

        return $this->image($svg);
    }

    private function number(float $value): string
    {
        return number_format($value, 3, '.', '');
    }

    private function image(string $contents): string
    {
        return 'data:image/svg+xml;base64,'.base64_encode('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">'.$contents.'</svg>');
    }
}
