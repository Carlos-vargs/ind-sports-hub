<?php

use App\Models\Athlete;
use App\Models\AthletePerformance;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\FederationSourceRecord;
use App\Services\FederationAnnualReport;
use Database\Seeders\AthletePointsDemoSeeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

function retirementFixture(): array
{
    $migration = require database_path('migrations/2026_11_01_000000_retire_historical_result_links.php');
    $migration->down();
    $federation = Federation::factory()->create();
    $athlete = Athlete::factory()->for($federation)->create();
    $event = Competition::create(['federation_id' => $federation->id, 'title' => 'Demo de retiro', 'calendar_year' => 2026, 'scheduled_on' => '2026-01-01', 'date_precision' => 'exact', 'status' => 'completed', 'activity_kind' => 'competition', 'scope' => 'international', 'is_simulated' => false]);
    $participant = $event->participants()->create(['athlete_id' => $athlete->id, 'name' => 'Atleta demo', 'role' => 'Atleta', 'status' => 'participated']);
    $entry = $event->trials()->create(['name' => 'Prueba demo', 'participation_kind' => 'individual'])->entries()->create(['name' => 'Inscripción demo']);
    $entry->members()->create(['competition_participant_id' => $participant->id, 'name' => $participant->name]);
    $result = $entry->results()->create(['phase' => 'Final', 'is_final' => true, 'medal' => 'gold', 'position' => 1]);
    $history = DB::table('athlete_performances')->insertGetId(['athlete_id' => $athlete->id, 'federation_id' => $federation->id, 'year' => 2026, 'scope' => 'international', 'gold_medals' => 1, 'silver_medals' => 0, 'bronze_medals' => 0, 'competition_result_id' => $result->id, 'historical_reference' => AthletePointsDemoSeeder::SOURCE.'-history-1', 'achievements' => AthletePointsDemoSeeder::NOTE.' Conciliado con resultado; no duplicar puntos.']);
    FederationSourceRecord::create(['source' => AthletePointsDemoSeeder::SOURCE, 'external_key' => 'history-1', 'model_type' => AthletePerformance::class, 'model_id' => $history, 'fingerprint' => 'demo', 'provenance' => []]);
    $manifest = FederationSourceRecord::create(['source' => AthletePointsDemoSeeder::SOURCE, 'external_key' => 'complete', 'model_type' => Federation::class, 'model_id' => $federation->id, 'fingerprint' => 'demo', 'provenance' => ['references' => 2, 'note' => 'Conservar']]);

    return compact('migration', 'federation', 'athlete', 'event', 'result', 'history', 'manifest');
}

test('retirement removes only the authorized duplicate and preserves result totals and audit', function () {
    extract(retirementFixture());
    $manual = $athlete->performances()->create(['federation_id' => $federation->id, 'year' => 2010, 'achievements' => 'Historial antiguo independiente']);
    $event->changes()->create(['action' => 'reconcile', 'before' => [], 'after' => ['performance_id' => $history]]);
    $migration->up();
    expect(Schema::hasColumn('athlete_performances', 'competition_result_id'))->toBeFalse()
        ->and($result->fresh())->not->toBeNull()->and($manual->fresh())->not->toBeNull();
    $this->assertDatabaseMissing('athlete_performances', ['id' => $history]);
    $this->assertDatabaseMissing('federation_source_records', ['source' => AthletePointsDemoSeeder::SOURCE, 'external_key' => 'history-1']);
    expect($manifest->fresh()->provenance)->toBe(['references' => 1, 'note' => 'Conservar']);
    $audit = $event->changes()->where('action', 'history-link-retired')->sole();
    expect($audit->before['history']['id'])->toBe($history)
        ->and($audit->after['preserved_result_id'])->toBe($result->id)
        ->and($event->changes()->where('action', 'reconcile')->count())->toBe(1)
        ->and(app(FederationAnnualReport::class)->build($federation, 2026)['medals']['gold_medals'])->toBe(1);
});

test('retirement refuses unknown links before deleting any authorized data', function () {
    extract(retirementFixture());
    $unknown = DB::table('athlete_performances')->insertGetId(['athlete_id' => $athlete->id, 'federation_id' => $federation->id, 'year' => 2010, 'competition_result_id' => $result->id, 'achievements' => 'No autorizado']);
    expect(fn () => $migration->up())->toThrow(RuntimeException::class, 'vínculo no autorizado');
    expect(Schema::hasColumn('athlete_performances', 'competition_result_id'))->toBeTrue();
    $this->assertDatabaseHas('athlete_performances', ['id' => $history]);
    $this->assertDatabaseHas('athlete_performances', ['id' => $unknown]);
    expect($manifest->fresh()->provenance['references'])->toBe(2)->and($event->changes()->count())->toBe(0);
});

test('retirement protects edited demo records instead of assuming all demo data is disposable', function (array $changes) {
    extract(retirementFixture());
    DB::table('athlete_performances')->where('id', $history)->update($changes);
    expect(fn () => $migration->up())->toThrow(RuntimeException::class);
    $this->assertDatabaseHas('athlete_performances', ['id' => $history, ...$changes]);
    expect($result->fresh())->not->toBeNull()->and($event->changes()->count())->toBe(0);
})->with([
    'achievement edit' => [['achievements' => 'Editado manualmente']],
    'ranking edit' => [['national_ranking' => 2]],
]);
