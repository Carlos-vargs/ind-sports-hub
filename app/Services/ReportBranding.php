<?php

namespace App\Services;

use App\Models\Federation;
use Illuminate\Support\Facades\Storage;
use PhpOffice\PhpSpreadsheet\Worksheet\Drawing;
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

    public function excel(Worksheet $sheet, ?Federation $federation): void
    {
        foreach ($this->paths($federation) as $name => $path) {
            $drawing = new Drawing;
            $drawing->setName($name === 'ind' ? 'Instituto Nicaragüense de Deportes' : $federation->name);
            $drawing->setPath($path);
            $drawing->setCoordinates($name === 'ind' ? 'E1' : 'G1');
            $drawing->setHeight(48);
            $drawing->setWorksheet($sheet);
        }
        $sheet->getRowDimension(1)->setRowHeight(42);
    }
}
