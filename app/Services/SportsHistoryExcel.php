<?php

namespace App\Services;

use App\Models\AthletePerformance;
use App\Models\Federation;
use App\Models\SportsCategory;
use App\Models\SportsHistoryImport;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Reader\Xlsx as XlsxReader;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Throwable;
use ZipArchive;

class SportsHistoryExcel
{
    public const HEADERS = [
        'referencia_registro', 'anio', 'atleta_id', 'clave_atleta', 'nombres', 'apellidos',
        'disciplina', 'categoria', 'rama', 'sexo', 'edad_minima', 'edad_maxima',
        'estado', 'alto_rendimiento', 'logros', 'resultados', 'oro', 'plata', 'bronce',
        'ranking_nacional', 'ranking_internacional',
    ];

    public const INDICATORS = ['anio', 'selecciones_nacionales', 'eventos_nacionales', 'eventos_internacionales', 'ranking_nacional', 'ranking_internacional'];

    public const LIMIT = 5000;

    public function template(Federation $federation): Spreadsheet
    {
        $book = new Spreadsheet;
        $sheet = $book->getActiveSheet()->setTitle('Historial');
        $sheet->fromArray(self::HEADERS);
        $book->createSheet()->setTitle('Indicadores')->fromArray(self::INDICATORS);
        $instructions = [
            ['Plantilla de historial deportivo', $federation->name],
            ['federacion_id', (string) $federation->id],
            ['Historial', 'Una fila por logro/resultado. También admite una fila de estado sin resultados.'],
            ['Año', 'Solo años anteriores al año actual. El año actual se registra desde el expediente.'],
            ['Identificación', 'Use atleta_id de la hoja Atletas; para incorporar un atleta nuevo, clave_atleta estable, nombres y apellidos.'],
            ['Clave externa', 'Conserve la misma clave_atleta en cada año. No use la misma clave para personas distintas.'],
            ['Referencia', 'referencia_registro es única por federación. Reimportar una fila idéntica se omite; una referencia con datos distintos bloquea.'],
            ['Categoría', 'Nombre y disciplina; rama, sexo y edades opcionales. Sexo: female, male, mixed o vacío.'],
            ['Estado', 'active, inactive o vacío si es desconocido.'],
            ['Alto rendimiento', 'si, no o vacío si es desconocido.'],
            ['Medallas', 'Cantidades enteras no negativas; vacío significa desconocido y 0 significa ninguna.'],
            ['Mismo atleta/año', 'Categoría, estado y alto rendimiento deben coincidir en todas sus filas.'],
            ['Indicadores', 'Opcional. Un registro por año para selecciones, eventos y rankings federativos históricos.'],
            ['Sin duplicación', 'Atletas, alto rendimiento, categorías, logros y medallas se calculan desde Historial.'],
            ['Presupuesto', 'Se calcula exclusivamente desde asignaciones aceptadas; no se importa como texto.'],
            ['Límite técnico', self::LIMIT.' filas por hoja, XLSX de hasta 10 MB, sin fórmulas.'],
            ['Confirmación', 'Subir solo valida. Revise la vista previa y confirme para insertar.'],
        ];
        $guide = $book->createSheet()->setTitle('Instrucciones');
        foreach ($instructions as $index => $row) {
            foreach ($row as $column => $value) {
                $guide->setCellValueExplicit([$column + 1, $index + 1], (string) $value, DataType::TYPE_STRING);
            }
        }
        $directory = $book->createSheet()->setTitle('Atletas');
        $directory->fromArray(['atleta_id', 'nombres', 'apellidos', 'disciplina', 'clave_atleta']);
        foreach ($federation->athletes()->orderBy('id')->cursor() as $index => $athlete) {
            foreach ([$athlete->id, $athlete->first_name, $athlete->last_name, $athlete->discipline, $athlete->historical_key] as $column => $value) {
                $directory->setCellValueExplicit([$column + 1, $index + 2], (string) $value, DataType::TYPE_STRING);
            }
        }
        foreach ($book->getAllSheets() as $tab) {
            $tab->freezePane('A2');
            $tab->getStyle('1:1')->getFont()->setBold(true);
            $tab->getColumnDimension('A')->setWidth(28);
            $tab->getColumnDimension('B')->setWidth($tab->getTitle() === 'Instrucciones' ? 110 : 20);
        }

        return $book;
    }

    public function write(Spreadsheet $book, string $path): void
    {
        $writer = new Xlsx($book);
        $writer->setPreCalculateFormulas(false);
        $writer->save($path);
        $book->disconnectWorksheets();
    }

    public function read(string $path, Federation $federation): array
    {
        $zip = new ZipArchive;
        if ($zip->open($path) !== true) {
            throw ValidationException::withMessages(['file' => 'Selecciona una plantilla XLSX válida.']);
        }
        $expanded = 0;
        for ($i = 0; $i < $zip->numFiles; $i++) {
            $expanded += $zip->statIndex($i)['size'];
        }
        $zip->close();
        if ($expanded > 40 * 1024 * 1024) {
            throw ValidationException::withMessages(['file' => 'El contenido expandido supera el límite técnico de 40 MB.']);
        }
        $reader = new XlsxReader;
        $reader->setReadDataOnly(true);
        $reader->setLoadSheetsOnly(['Historial', 'Indicadores', 'Instrucciones']);
        try {
            foreach ($reader->listWorksheetInfo($path) as $info) {
                if (in_array($info['worksheetName'], ['Historial', 'Indicadores'], true)
                    && ($info['totalRows'] > self::LIMIT + 1 || $info['totalColumns'] > count(self::HEADERS))) {
                    throw ValidationException::withMessages(['file' => 'La plantilla supera el límite de filas o columnas.']);
                }
            }
            $book = $reader->load($path);
            $owner = $book->getSheetByName('Instrucciones');
            if (! $owner || (string) $owner->getCell('B2')->getValue() !== (string) $federation->id) {
                throw ValidationException::withMessages(['file' => 'La plantilla no corresponde a la federación seleccionada.']);
            }
            $raw = [];
            foreach (['Historial' => self::HEADERS, 'Indicadores' => self::INDICATORS] as $name => $headers) {
                $sheet = $book->getSheetByName($name);
                if (! $sheet) {
                    throw ValidationException::withMessages(['file' => "Falta la hoja {$name}."]);
                }
                foreach ($headers as $index => $header) {
                    if ($sheet->getCell([$index + 1, 1])->getValue() !== $header) {
                        throw ValidationException::withMessages(['file' => "La cabecera de {$name} no coincide con la plantilla."]);
                    }
                }
                for ($row = 2; $row <= $sheet->getHighestDataRow(); $row++) {
                    $values = [];
                    $formula = false;
                    foreach ($headers as $index => $header) {
                        $cell = $sheet->getCell([$index + 1, $row]);
                        $formula = $formula || $cell->getDataType() === DataType::TYPE_FORMULA;
                        $values[$header] = filled($cell->getValue()) ? trim((string) $cell->getValue()) : null;
                    }
                    if (array_filter($values, fn ($value) => $value !== null)) {
                        $raw[] = ['sheet' => $name, 'row' => $row, 'values' => $values, 'formula' => $formula];
                    }
                }
            }
            $book->disconnectWorksheets();
        } catch (ValidationException $exception) {
            throw $exception;
        } catch (Throwable $exception) {
            report($exception);
            throw ValidationException::withMessages(['file' => 'No se pudo leer el XLSX. Usa una plantilla sin contraseña y sin fórmulas.']);
        }
        if (! $raw) {
            throw ValidationException::withMessages(['file' => 'La plantilla no contiene registros.']);
        }

        return $this->validateRows($raw, $federation);
    }

    public function validateRows(array $raw, Federation $federation): array
    {
        $rows = [];
        $references = [];
        $seasons = [];
        $keys = [];
        $years = [];
        $resultSignatures = [];
        foreach ($raw as $item) {
            $v = $item['values'];
            $errors = $item['formula'] ? ['No se admiten fórmulas. Reemplázalas por valores.'] : [];
            $warnings = [];
            $skip = false;
            $athlete = null;
            if ($item['sheet'] === 'Indicadores') {
                $rules = ['anio' => ['required', 'integer', 'between:1900,'.(now()->year - 1)]];
                foreach (array_slice(self::INDICATORS, 1, 3) as $field) {
                    $rules[$field] = ['nullable', 'integer', 'min:0', 'max:2147483647'];
                }
                foreach (array_slice(self::INDICATORS, 4) as $field) {
                    $rules[$field] = ['nullable', 'string', 'max:255'];
                }
                $validation = Validator::make($v, $rules);
                $errors = [...$errors, ...$validation->errors()->all()];
                if (isset($years[$v['anio']])) {
                    $errors[] = 'Hay más de una fila de indicadores para este año.';
                }
                $years[$v['anio']] = true;
                $report = $federation->reports()->where('year', $v['anio'])->first();
                $data = $this->indicatorData($v);
                if ($report) {
                    if ($this->equal($report->toArray(), $data)) {
                        $skip = true;
                    } else {
                        $errors[] = 'Ya existen indicadores distintos para este año; revisa el legado antes de importar.';
                    }
                }
            } else {
                $validation = Validator::make($v, [
                    'referencia_registro' => ['required', 'string', 'max:100'],
                    'anio' => ['required', 'integer', 'between:1900,'.(now()->year - 1)],
                    'atleta_id' => ['nullable', 'integer', 'min:1'], 'clave_atleta' => ['nullable', 'string', 'max:100'],
                    'nombres' => ['nullable', 'string', 'max:100'], 'apellidos' => ['nullable', 'string', 'max:100'],
                    'disciplina' => ['required', 'string', 'max:100'], 'categoria' => ['nullable', 'string', 'max:100'],
                    'rama' => ['nullable', 'string', 'max:100'], 'sexo' => ['nullable', 'in:female,male,mixed'],
                    'edad_minima' => ['nullable', 'integer', 'between:0,130'],
                    'edad_maxima' => ['nullable', 'integer', 'between:0,130'],
                    'estado' => ['nullable', 'in:active,inactive'], 'alto_rendimiento' => ['nullable', 'in:si,no'],
                    'logros' => ['nullable', 'string', 'max:5000'], 'resultados' => ['nullable', 'string', 'max:5000'],
                    'oro' => ['nullable', 'integer', 'min:0', 'max:100000'], 'plata' => ['nullable', 'integer', 'min:0', 'max:100000'],
                    'bronce' => ['nullable', 'integer', 'min:0', 'max:100000'],
                    'ranking_nacional' => ['nullable', 'string', 'max:255'], 'ranking_internacional' => ['nullable', 'string', 'max:255'],
                ]);
                $errors = [...$errors, ...$validation->errors()->all()];
                if ($v['edad_minima'] !== null && $v['edad_maxima'] !== null && (int) $v['edad_maxima'] < (int) $v['edad_minima']) {
                    $errors[] = 'La edad máxima debe ser mayor o igual a la mínima.';
                }
                if ($v['categoria'] === null && array_filter(Arr::only($v, ['rama', 'sexo', 'edad_minima', 'edad_maxima']), fn ($value) => $value !== null)) {
                    $errors[] = 'Indica una categoría para registrar rama, sexo o edades.';
                }
                if (isset($references[$v['referencia_registro']])) {
                    $errors[] = 'Referencia repetida dentro del archivo.';
                }
                $references[$v['referencia_registro']] = true;
                if ($v['atleta_id'] !== null) {
                    $athlete = $federation->athletes()->find($v['atleta_id']);
                    if (! $athlete) {
                        $errors[] = 'El atleta_id no existe en la federación seleccionada.';
                    }
                } elseif ($v['clave_atleta'] !== null) {
                    $athlete = $federation->athletes()->where('historical_key', $v['clave_atleta'])->first();
                    if (! $athlete) {
                        if (! $v['nombres'] || ! $v['apellidos']) {
                            $errors[] = 'Un atleta nuevo requiere nombres y apellidos.';
                        }
                        $matches = $federation->athletes()->whereRaw('LOWER(first_name) = ?', [mb_strtolower($v['nombres'] ?? '')])
                            ->whereRaw('LOWER(last_name) = ?', [mb_strtolower($v['apellidos'] ?? '')])->exists();
                        if ($matches) {
                            $errors[] = 'Existe un atleta con estos nombres. Usa su atleta_id para evitar duplicarlo.';
                        } else {
                            $warnings[] = 'Se creará un expediente histórico con esta clave; su estado actual no se inferirá del pasado.';
                        }
                    }
                } else {
                    $errors[] = 'Indica atleta_id o clave_atleta estable.';
                }
                if ($athlete && (($v['nombres'] !== null && mb_strtolower($athlete->first_name) !== mb_strtolower($v['nombres']))
                    || ($v['apellidos'] !== null && mb_strtolower($athlete->last_name) !== mb_strtolower($v['apellidos'])))) {
                    $errors[] = 'Los nombres no coinciden con el atleta identificado.';
                }
                if ($v['clave_atleta'] !== null) {
                    $identity = $athlete ? 'id:'.$athlete->id : 'name:'.mb_strtolower(($v['nombres'] ?? '').'|'.($v['apellidos'] ?? ''));
                    if (isset($keys[$v['clave_atleta']]) && $keys[$v['clave_atleta']] !== $identity) {
                        $errors[] = 'La clave_atleta se utiliza para personas distintas.';
                    }
                    $keys[$v['clave_atleta']] = $identity;
                }
                $category = $this->categoryValues($v);
                $categoryKey = $v['categoria'] === null ? null : SportsCategory::key($category);
                $categoryId = $categoryKey === null ? null : SportsCategory::where('federation_id', $federation->id)->where('category_key', $categoryKey)->value('id');
                $seasonData = ['status' => $v['estado'], 'is_high_performance' => $this->boolean($v['alto_rendimiento']), 'category_id' => $categoryId];
                $seasonKey = ($athlete ? 'id:'.$athlete->id : 'key:'.$v['clave_atleta']).'|'.$v['anio'];
                $signature = [$v['estado'], $v['alto_rendimiento'], $categoryKey, $v['disciplina']];
                if (isset($seasons[$seasonKey]) && $seasons[$seasonKey] !== $signature) {
                    $errors[] = 'Las filas del mismo atleta y año tienen categoría, disciplina, estado o alto rendimiento distintos.';
                }
                $seasons[$seasonKey] = $signature;
                $season = $athlete?->seasons()->where('federation_id', $federation->id)->where('year', $v['anio'])->first();
                if ($season && (! $this->equal($season->toArray(), $seasonData) || ($categoryKey !== null && $categoryId === null))) {
                    $errors[] = 'El estado anual existente difiere de esta fila; no se sobrescribirá.';
                }
                $existing = AthletePerformance::where('federation_id', $federation->id)->where('historical_reference', $v['referencia_registro'])->first();
                if ($existing) {
                    $data = [...$this->performanceValues($v), 'athlete_id' => $athlete?->id, 'category_id' => $categoryId];
                    if ($this->equal($existing->toArray(), $data) && ($categoryKey === null || $categoryId !== null)) {
                        $skip = true;
                    } else {
                        $errors[] = 'La referencia ya existe con datos distintos. No se reemplazará el historial.';
                    }
                } elseif ($athlete && $this->hasPerformance($v)) {
                    $duplicate = $athlete->performances()->where('federation_id', $federation->id)->where('year', $v['anio'])->get()
                        ->contains(fn ($record) => $this->equal($record->toArray(), $this->performanceValues($v)) && $record->category_id == $categoryId);
                    if ($duplicate) {
                        $errors[] = 'El atleta ya tiene un resultado idéntico, con otra referencia. Revisa el registro existente.';
                    }
                }
                if ($this->hasPerformance($v)) {
                    $resultSignature = hash('sha256', json_encode([$seasonKey, $categoryKey, $this->performanceValues($v)]));
                    if (isset($resultSignatures[$resultSignature])) {
                        $errors[] = 'Resultado idéntico repetido dentro del archivo con otra referencia.';
                    }
                    $resultSignatures[$resultSignature] = true;
                }
                if ($v['estado'] === null || $v['alto_rendimiento'] === null) {
                    $warnings[] = 'Estado o alto rendimiento desconocido; no se contará como activo/alto rendimiento confirmado.';
                }
            }
            $rows[] = [...$item, 'athlete_id' => $athlete?->id, 'errors' => $errors, 'warnings' => $warnings,
                'action' => $errors ? 'error' : ($skip ? 'skip' : 'insert')];
        }

        return ['rows' => $rows, 'total' => count($rows),
            'errors' => count(array_filter($rows, fn ($row) => $row['errors'])),
            'insert' => count(array_filter($rows, fn ($row) => $row['action'] === 'insert')),
            'skip' => count(array_filter($rows, fn ($row) => $row['action'] === 'skip'))];
    }

    public function confirm(SportsHistoryImport $import, Federation $federation): array
    {
        return DB::transaction(function () use ($import, $federation) {
            // Serialize imports for a federation, including revalidation after preview.
            Federation::whereKey($federation->id)->lockForUpdate()->firstOrFail();
            $import = SportsHistoryImport::whereKey($import->id)->lockForUpdate()->firstOrFail();
            if ($import->status === 'confirmed') {
                return $import->payload;
            }
            if ($import->expires_at->isPast()) {
                throw ValidationException::withMessages(['import' => 'La vista previa expiró. Sube nuevamente la plantilla.']);
            }
            $payload = $this->validateRows($import->payload['rows'], $federation);
            if ($payload['errors']) {
                throw ValidationException::withMessages(['import' => 'Hay errores o conflictos nuevos. Sube el archivo corregido para revisar otra vista previa.']);
            }
            $athleteCache = [];
            $categoryCache = [];
            $seasonCache = [];
            $performanceRows = [];
            foreach ($payload['rows'] as $row) {
                if ($row['action'] === 'skip') {
                    continue;
                }
                $v = $row['values'];
                if ($row['sheet'] === 'Indicadores') {
                    $federation->reports()->create([...$this->indicatorData($v), 'recorded_by' => $import->uploaded_by]);

                    continue;
                }
                $athleteKey = $row['athlete_id'] ? 'id:'.$row['athlete_id'] : 'key:'.$v['clave_atleta'];
                $athlete = $athleteCache[$athleteKey] ??= $row['athlete_id'] ? $federation->athletes()->findOrFail($row['athlete_id'])
                    : $federation->athletes()->firstOrCreate(['historical_key' => $v['clave_atleta']], [
                        'first_name' => $v['nombres'], 'last_name' => $v['apellidos'], 'discipline' => $v['disciplina'],
                        // A historical entry does not assert current activity.
                        'status' => 'inactive',
                    ]);
                $categoryKey = SportsCategory::key($this->categoryValues($v));
                $category = $v['categoria'] === null ? null : ($categoryCache[$categoryKey] ??= SportsCategory::firstOrCreate([
                    'federation_id' => $federation->id, 'category_key' => SportsCategory::key($this->categoryValues($v)),
                ], $this->categoryValues($v)));
                $seasonKey = $athlete->id.'|'.$v['anio'];
                if (! isset($seasonCache[$seasonKey])) {
                    $athlete->seasons()->firstOrCreate(['federation_id' => $federation->id, 'year' => $v['anio']], [
                        'category_id' => $category?->id, 'status' => $v['estado'],
                        'is_high_performance' => $this->boolean($v['alto_rendimiento']), 'recorded_by' => $import->uploaded_by, 'source' => 'historical',
                    ]);
                    $seasonCache[$seasonKey] = true;
                }
                // State-only rows still have a durable reference to make replay idempotent.
                $performanceRows[] = [
                    'athlete_id' => $athlete->id, 'created_at' => now(), 'updated_at' => now(),
                    ...$this->performanceValues($v), 'federation_id' => $federation->id,
                    'category_id' => $category?->id, 'historical_reference' => $v['referencia_registro'],
                    'recorded_by' => $import->uploaded_by,
                ];
            }
            foreach (array_chunk($performanceRows, 500) as $chunk) {
                AthletePerformance::insert($chunk);
            }
            $import->update(['status' => 'confirmed', 'confirmed_at' => now(), 'payload' => $payload]);

            return $payload;
        });
    }

    private function indicatorData(array $v): array
    {
        return ['year' => $v['anio'], 'national_teams_count' => $v['selecciones_nacionales'],
            'national_events_count' => $v['eventos_nacionales'], 'international_events_count' => $v['eventos_internacionales'],
            'national_ranking' => $v['ranking_nacional'], 'international_ranking' => $v['ranking_internacional']];
    }

    private function categoryValues(array $v): array
    {
        return ['name' => $v['categoria'], 'discipline' => $v['disciplina'], 'branch' => $v['rama'],
            'sex' => $v['sexo'], 'min_age' => $v['edad_minima'], 'max_age' => $v['edad_maxima']];
    }

    private function performanceValues(array $v): array
    {
        return ['year' => $v['anio'], 'achievements' => $v['logros'], 'results' => $v['resultados'],
            'gold_medals' => $v['oro'], 'silver_medals' => $v['plata'], 'bronze_medals' => $v['bronce'],
            'national_ranking' => $v['ranking_nacional'], 'international_ranking' => $v['ranking_internacional']];
    }

    private function hasPerformance(array $v): bool
    {
        return (bool) array_filter(Arr::except($this->performanceValues($v), ['year']), fn ($value) => $value !== null);
    }

    private function boolean(?string $value): ?bool
    {
        return $value === null ? null : $value === 'si';
    }

    private function equal(array $actual, array $expected): bool
    {
        foreach ($expected as $field => $value) {
            if ($value === null ? ($actual[$field] ?? null) !== null : (string) ($actual[$field] ?? '') !== (string) $value) {
                return false;
            }
        }

        return true;
    }
}
