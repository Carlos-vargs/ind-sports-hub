<?php

use App\Models\AthletePerformance;
use App\Models\Competition;
use App\Models\CompetitionResult;
use App\Models\FederationSourceRecord;
use App\Services\CompetitionRecords;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function () {
            $source = 'athlete-points-flow-demo-v1';
            $records = DB::table('athlete_performances')->whereNotNull('competition_result_id')->lockForUpdate()->get();
            $verified = [];
            foreach ($records as $record) {
                $reference = FederationSourceRecord::where('source', $source)->where('external_key', 'history-1')
                    ->where('model_type', AthletePerformance::class)->where('model_id', $record->id)->lockForUpdate()->first();
                $result = CompetitionResult::with('entry.trial.competition')->find($record->competition_result_id);
                $expected = 'PRUEBA LOCAL: datos completamente ficticios; no acreditan resultados reales. Federación exclusiva de pruebas. Conciliado con resultado; no duplicar puntos.';
                if (! $reference || $record->historical_reference !== $source.'-history-1' || $record->achievements !== $expected
                    || ! $result || $record->federation_id !== $result->entry->trial->competition->federation_id
                    || (int) $record->year !== (int) $result->entry->trial->competition->calendar_year
                    || ! $result->entry->members()->whereHas('participant', fn ($q) => $q->where('athlete_id', $record->athlete_id))->exists()
                    || (int) $record->gold_medals !== 1 || (int) $record->silver_medals !== 0 || (int) $record->bronze_medals !== 0
                    || $record->national_ranking !== null || $record->international_ranking !== null || $record->results !== null
                    || $record->created_at !== $record->updated_at
                    || $record->scope !== 'international' || $result->medal !== 'gold' || ! $result->is_final) {
                    throw new RuntimeException('Retiro detenido: el historial '.$record->id.' tiene un vínculo no autorizado para limpieza automática. Revísalo antes de migrar.');
                }
                $verified[] = [$record, $reference, $result];
            }
            foreach ($verified as [$record, $reference, $result]) {
                app(CompetitionRecords::class)->audit(Competition::findOrFail($result->entry->trial->competition_id), null,
                    'history-link-retired', ['history' => (array) $record, 'source_record' => $reference->toArray()],
                    ['preserved_result_id' => $result->id], 'Retiro autorizado del duplicado histórico de demostración; resultado conservado.');
                DB::table('athlete_performances')->where('id', $record->id)->delete();
                $reference->delete();
            }
            if ($verified) {
                $manifest = FederationSourceRecord::where('source', $source)->where('external_key', 'complete')->lockForUpdate()->first();
                if ($manifest) {
                    $manifest->update(['provenance' => [...$manifest->provenance, 'references' => FederationSourceRecord::where('source', $source)->count()]]);
                }
            }
            Schema::table('athlete_performances', fn (Blueprint $table) => $table->dropConstrainedForeignId('competition_result_id'));
        });
    }

    public function down(): void
    {
        // Schema rollback does not recreate the explicitly removed demo duplicate.
        Schema::table('athlete_performances', fn (Blueprint $table) => $table->foreignId('competition_result_id')->nullable()->constrained()->restrictOnDelete());
    }
};
