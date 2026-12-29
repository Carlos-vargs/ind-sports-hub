<?php

use App\Models\Federation;
use App\Services\ReportBranding;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Shared\Drawing as DrawingSize;
use PhpOffice\PhpSpreadsheet\Spreadsheet;

function brandedSheet(int $columns, ?array $logo): array
{
    Storage::fake('public');
    $federation = Federation::factory()->create(['name' => '=Federación con nombre extenso '.str_repeat('de demostración ', 12), 'acronym' => 'DEMO']);
    if ($logo) {
        $path = UploadedFile::fake()->image('logo.png', ...$logo)->store('federations', 'public');
        $federation->update(['logo_path' => $path]);
    }
    $book = new Spreadsheet;
    $sheet = $book->getActiveSheet();
    $sheet->setTitle('Resultados');
    for ($column = 1; $column <= $columns; $column++) {
        $sheet->getColumnDimensionByColumn($column)->setWidth($columns === 1 ? 110 : 24);
        $sheet->setCellValue([$column, 7], 'Dato '.$column);
        $sheet->setCellValueExplicit([$column, 8], '=dato literal', DataType::TYPE_STRING);
    }
    app(ReportBranding::class)->excel($sheet, $federation, 'Calendario federativo', 'Período: 2026', $columns, 'Fechas por confirmar.');

    return [$book, $federation];
}

test('excel header follows pdf hierarchy and centers proportional logos within the data width', function (int $columns, ?array $logo) {
    [$book, $federation] = brandedSheet($columns, $logo);
    $sheet = $book->getActiveSheet();
    $last = Coordinate::stringFromColumnIndex($columns);
    expect($sheet->getCell('A2')->getValue())->toBe('Calendario federativo')
        ->and($sheet->getStyle('A2')->getFont()->getSize())->toBe(16.0)
        ->and($sheet->getStyle('A2')->getFont()->getBold())->toBeTrue()
        ->and($sheet->getStyle('A2')->getAlignment()->getHorizontal())->toBe('center')
        ->and($sheet->getCell('A3')->getValue())->toBe($federation->name.' (DEMO)')
        ->and($sheet->getCell('A3')->getDataType())->toBe(DataType::TYPE_STRING)
        ->and($sheet->getCell('A4')->getValue())->toBe('Período: 2026')
        ->and($sheet->getCell('A5')->getValue())->toBe('Resultados')
        ->and($sheet->getCell('A8')->getValue())->toBe('=dato literal')
        ->and($sheet->getCell('A8')->getDataType())->toBe(DataType::TYPE_STRING)
        ->and($sheet->getFreezePane())->toBe('A8')
        ->and($sheet->getAutoFilter()->getRange())->toBe('A7:'.$last.'8')
        ->and($sheet->getPageSetup()->getPrintArea())->toBe('A1:'.$last.'8');
    if ($columns > 1) {
        expect($sheet->getMergeCells())->toHaveKey('A2:'.$last.'2');
    }
    $widths = [];
    for ($column = 1; $column <= $columns; $column++) {
        $widths[] = DrawingSize::cellDimensionToPixels($sheet->getColumnDimensionByColumn($column)->getWidth(), $book->getDefaultStyle()->getFont());
    }
    $drawings = $sheet->getDrawingCollection();
    expect($drawings)->toHaveCount($logo ? 2 : 1)
        ->and($drawings[0]->getName())->toBe('Instituto Nicaragüense de Deportes');
    $bounds = [];
    foreach ($drawings as $drawing) {
        [$column, $row] = Coordinate::coordinateFromString($drawing->getCoordinates());
        $left = array_sum(array_slice($widths, 0, Coordinate::columnIndexFromString($column) - 1)) + $drawing->getOffsetX();
        $bounds[] = [$left, $left + $drawing->getWidth()];
        [$width, $height] = getimagesize($drawing->getPath());
        expect($row)->toBe('1')->and($drawing->getHeight())->toBeLessThanOrEqual(55)
            ->and($drawing->getWidth())->toBeLessThanOrEqual(180)
            ->and(abs($drawing->getWidth() - $width * $drawing->getHeight() / $height))->toBeLessThanOrEqual(1)
            ->and($drawing->getOffsetY() + $drawing->getHeight())->toBeLessThan($sheet->getRowDimension(1)->getRowHeight() * 4 / 3);
    }
    expect(abs($bounds[0][0] + $bounds[array_key_last($bounds)][1] - array_sum($widths)))->toBeLessThanOrEqual(2);
    if ($logo) {
        expect($bounds[0][1])->toBeLessThan($bounds[1][0]);
    }
    $book->disconnectWorksheets();
})->with([
    'one column, missing federation logo' => [1, null],
    'two columns, wide federation logo' => [2, [1500, 100]],
    'wide annex, tall federation logo' => [21, [100, 1500]],
]);
