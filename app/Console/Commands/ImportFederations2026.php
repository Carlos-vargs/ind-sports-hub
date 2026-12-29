<?php

namespace App\Console\Commands;

use App\Services\FederationDatasetImport;
use Illuminate\Console\Command;
use Illuminate\Validation\ValidationException;

class ImportFederations2026 extends Command
{
    protected $signature = 'federations:import-2026 {--path= : Ruta del conjunto privado normalizado} {--dry-run : Validar y previsualizar sin escritura}';

    protected $description = 'Carga explícita y reproducible de los documentos federativos de 2026';

    public function handle(FederationDatasetImport $import): int
    {
        try {
            $dataset = $import->read($this->option('path') ?: storage_path('app/private/federations-2026/dataset.json'));
            $report = $import->run($dataset, (bool) $this->option('dry-run'));
            $this->line(json_encode($report, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

            return $report['pending'] > 0 ? self::FAILURE : self::SUCCESS;
        } catch (ValidationException $exception) {
            foreach ($exception->errors() as $messages) {
                foreach ($messages as $message) {
                    $this->error($message);
                }
            }

            return self::FAILURE;
        }
    }
}
