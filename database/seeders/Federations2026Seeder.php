<?php

namespace Database\Seeders;

use App\Services\FederationDatasetImport;
use Illuminate\Database\Seeder;

class Federations2026Seeder extends Seeder
{
    public function run(): void
    {
        $import = app(FederationDatasetImport::class);
        $report = $import->run($import->read(storage_path('app/private/federations-2026/dataset.json')));
        $this->command?->line(json_encode($report, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    }
}
