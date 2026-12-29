<?php

namespace App\Services;

use App\Models\Federation;
use Illuminate\Support\Facades\Storage;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Shared\Drawing as DrawingSize;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Drawing;
use PhpOffice\PhpSpreadsheet\Worksheet\PageSetup;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class ReportBranding
{
    public function paths(?Federation $federation): array
    {
        $paths = ['ind' => public_path('logo-ind.png')];
        if ($federation?->logo_path && Storage::disk('public')->exists($federation->logo_path)) {
            $path = realpath(Storage::disk('public')->path($federation->logo_path));
            $root = realpath(Storage::disk('public')->path(''));
            if ($path && $root && str_starts_with($path, $root.DIRECTORY_SEPARATOR) && filesize($path) <= 10 * 1024 * 1024 && @getimagesize($path)) {
                $paths['federation'] = $path;
            }
        }

        return array_filter($paths, fn ($path) => is_file($path) && @getimagesize($path));
    }

    public function images(?Federation $federation): array
    {
        $images = [];
        foreach ($this->paths($federation) as $name => $path) {
            $mime = getimagesize($path)['mime'];
            $images[$name] = 'data:'.$mime.';base64,'.base64_encode(file_get_contents($path));
        }

        return $images;
    }

    public const TABLE_HEADER_ROW = 7;

    public function excel(Worksheet $sheet, Federation $federation, string $title, string $period, int $columns, ?string $note = null): void
    {
        $last = Coordinate::stringFromColumnIndex($columns);
        $font = $sheet->getParent()->getDefaultStyle()->getFont();
        $widths = [];
        for ($column = 1; $column <= $columns; $column++) {
            $width = $sheet->getColumnDimensionByColumn($column)->getWidth();
            $widths[] = DrawingSize::cellDimensionToPixels($width > 0 ? $width : 24, $font);
        }
        $totalWidth = array_sum($widths);
        $logos = [];
        foreach ($this->paths($federation) as $name => $path) {
            [$width, $height] = getimagesize($path);
            $scale = min(55 / $height, 180 / $width);
            $logos[] = ['name' => $name, 'path' => $path, 'width' => $width * $scale, 'height' => $height * $scale];
        }
        $gap = count($logos) > 1 ? 24 : 0;
        $groupWidth = array_sum(array_column($logos, 'width')) + $gap * max(0, count($logos) - 1);
        $scale = $groupWidth > 0 ? min(1, max(1, $totalWidth - 16) / $groupWidth) : 1;
        $left = ($totalWidth - $groupWidth * $scale) / 2;
        foreach ($logos as $logo) {
            $column = 0;
            $offset = $left;
            while ($column < $columns - 1 && $offset >= $widths[$column]) {
                $offset -= $widths[$column++];
            }
            $width = max(1, (int) round($logo['width'] * $scale));
            $height = max(1, (int) round($logo['height'] * $scale));
            $drawing = new Drawing;
            $drawing->setName($logo['name'] === 'ind' ? 'Instituto Nicaragüense de Deportes' : $federation->name);
            $drawing->setPath($logo['path']);
            $drawing->setResizeProportional(false)->setWidthAndHeight($width, $height);
            $drawing->setCoordinates(Coordinate::stringFromColumnIndex($column + 1).'1');
            $drawing->setOffsetX((int) round($offset))->setOffsetY((int) round((74 - $height) / 2));
            $drawing->setWorksheet($sheet);
            $left += $width + $gap * $scale;
        }
        $sheet->getRowDimension(1)->setRowHeight(56);
        $values = [2 => $title, 3 => $federation->name.' ('.$federation->acronym.')', 4 => $period, 5 => $sheet->getTitle(), 6 => $note ?? ''];
        foreach ($values as $row => $value) {
            if ($columns > 1) {
                $sheet->mergeCells('A'.$row.':'.$last.$row);
            }
            $sheet->setCellValueExplicit('A'.$row, $value, DataType::TYPE_STRING);
            $style = $sheet->getStyle('A'.$row.':'.$last.$row);
            $size = $row === 2 ? 16 : ($row === 5 ? 12 : ($row === 6 ? 9 : 11));
            $style->getFont()->setSize($size)->setBold(in_array($row, [2, 3, 5]))->getColor()->setARGB($row === 6 ? 'FF555555' : 'FF171717');
            $style->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER)->setVertical(Alignment::VERTICAL_CENTER)->setWrapText(true);
            $lines = max(1, (int) ceil(mb_strlen($value) * $size * 0.7 / max(1, $totalWidth - 12)));
            $sheet->getRowDimension($row)->setRowHeight($value === '' ? 8 : max($row === 2 ? 28 : 20, $lines * $size * 1.5 + 6));
        }
        $header = self::TABLE_HEADER_ROW;
        $sheet->getStyle('A'.$header.':'.$last.$header)->getFont()->setBold(true);
        $sheet->getStyle('A'.$header.':'.$last.$header)->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FFEEEEEE');
        $sheet->getRowDimension($header)->setRowHeight(32);
        $sheet->freezePane('A'.($header + 1));
        $sheet->setAutoFilter('A'.$header.':'.$last.max($header, $sheet->getHighestDataRow()));
        $sheet->getPageSetup()->setPrintArea('A1:'.$last.$sheet->getHighestDataRow())
            ->setRowsToRepeatAtTopByStartAndEnd(1, $header)->setPaperSize(PageSetup::PAPERSIZE_A4)
            ->setOrientation($columns > 6 ? PageSetup::ORIENTATION_LANDSCAPE : PageSetup::ORIENTATION_PORTRAIT)
            ->setFitToWidth(1)->setFitToHeight(0);
    }
}
