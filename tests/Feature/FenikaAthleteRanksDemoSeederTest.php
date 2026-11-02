<?php

use App\Models\Athlete;
use App\Models\AthletePerformance;
use App\Models\AthleteSeason;
use App\Models\Competition;
use App\Models\CompetitionExpense;
use App\Models\Federation;
use App\Models\FederationSourceRecord;
use App\Models\NationalTeam;
use App\Models\SportsCategory;
use App\Models\User;
use App\Services\AthletePoints;
use Database\Seeders\FenikaAthleteRanksDemoSeeder;
use Database\Seeders\UseCaseRoleSeeder;

beforeEach(function () {
    $this->travelTo(now()->setDate(2026, 11, 2)->startOfDay());
    $this->seed(UseCaseRoleSeeder::class);
    $this->federation = Federation::factory()->create(['name' => 'Federación Nicaragüense de Karate Do', 'acronym' => 'FENIKA-DO']);
    $data = ['federation_id' => $this->federation->id, 'name' => 'Senior -67 kg', 'discipline' => 'Karate Do'];
    $this->category = SportsCategory::create([...$data, 'category_key' => SportsCategory::key($data), 'is_active' => true]);
    $this->actor = User::factory()->create()->assignRole('Administrador');
});

test('fenika demo creates exact bronze silver and gold scores with fictional histories and no other domain data', function () {
    $existing = Athlete::factory()->for($this->federation)->create(['age' => 27]);
    $before = $existing->refresh()->getAttributes();
    $this->seed(FenikaAthleteRanksDemoSeeder::class);
    $athletes = Athlete::where('historical_key', 'like', FenikaAthleteRanksDemoSeeder::SOURCE.'%')->get();
    $scores = app(AthletePoints::class)->forAthletes($athletes);
    foreach (['Bronce' => [20, false], 'Plata' => [60, false], 'Oro' => [120, true]] as $rank => [$points, $elite]) {
        $athlete = $athletes->firstWhere('first_name', 'PRUEBA '.$rank);
        expect($athlete)->not->toBeNull();
        expect($athlete->federation_id)->toBe($this->federation->id)->and($athlete->category_id)->toBe($this->category->id)
            ->and($athlete->discipline)->toBe('Karate Do')->and($athlete->last_name)->toBe('FENIKA')
            ->and($athlete->status)->toBe('active')->and($athlete->age)->toBe(25)->and($athlete->birth_date)->toBeNull()
            ->and($athlete->identity_number)->toBeNull()->and($athlete->is_high_performance)->toBeFalse()
            ->and($scores[$athlete->id]['score_points'])->toBe($points)->and($scores[$athlete->id]['is_elite'])->toBe($elite);
        $history = $athlete->performances()->sole();
        expect($history->year)->toBe(2026)->and($history->recorded_by)->toBe($this->actor->id)
            ->and($history->achievements)->toBe(FenikaAthleteRanksDemoSeeder::NOTE)
            ->and($athlete->seasons()->sole()->year)->toBe(2026);
    }
    expect($existing->fresh()->getAttributes())->toBe($before)
        ->and(Athlete::count())->toBe(4)->and(AthletePerformance::count())->toBe(3)->and(AthleteSeason::count())->toBe(3)
        ->and(FederationSourceRecord::count())->toBe(10)->and(SportsCategory::count())->toBe(1)
        ->and(Federation::count())->toBe(1)->and(User::count())->toBe(1)
        ->and(Competition::count())->toBe(0)->and(NationalTeam::count())->toBe(0)->and(CompetitionExpense::count())->toBe(0);
});

test('fenika demo reloads preserve manual edits and never renew historical years or seasons', function () {
    $this->seed(FenikaAthleteRanksDemoSeeder::class);
    $athlete = Athlete::where('historical_key', FenikaAthleteRanksDemoSeeder::SOURCE.'-Bronce')->sole();
    $athlete->update(['last_name' => 'Edición manual ficticia', 'status' => 'inactive']);
    $history = $athlete->performances()->sole();
    $history->update(['achievements' => 'Historial editado manualmente']);
    $this->travelTo(now()->setDate(2027, 11, 2));
    $this->seed(FenikaAthleteRanksDemoSeeder::class);
    expect(Athlete::count())->toBe(3)->and(AthletePerformance::count())->toBe(3)->and(AthleteSeason::count())->toBe(3)
        ->and(FederationSourceRecord::count())->toBe(10)->and($athlete->fresh()->last_name)->toBe('Edición manual ficticia')
        ->and($athlete->fresh()->status)->toBe('inactive')->and($history->fresh()->year)->toBe(2026)
        ->and($history->fresh()->achievements)->toBe('Historial editado manualmente')
        ->and($athlete->seasons()->sole()->year)->toBe(2026);
});

test('fenika demo refuses incomplete references without duplicating athletes', function ($missing) {
    $this->seed(FenikaAthleteRanksDemoSeeder::class);
    if ($missing === 'manifest') {
        FederationSourceRecord::where('source', FenikaAthleteRanksDemoSeeder::SOURCE)->where('external_key', 'complete')->delete();
    } elseif ($missing === 'history') {
        AthletePerformance::first()->delete();
    } else {
        FederationSourceRecord::where('source', FenikaAthleteRanksDemoSeeder::SOURCE)->delete();
    }
    expect(fn () => $this->seed(FenikaAthleteRanksDemoSeeder::class))->toThrow(RuntimeException::class);
    expect(Athlete::count())->toBe(3)->and(AthleteSeason::count())->toBe(3);
})->with(['manifest', 'history', 'all references']);

test('fenika demo requires existing federation category and administrator', function ($missing) {
    if ($missing === 'federation') {
        $this->federation->update(['acronym' => 'OTRA']);
    } elseif ($missing === 'category') {
        $this->category->update(['is_active' => false]);
    } else {
        $this->actor->removeRole('Administrador');
    }
    expect(fn () => $this->seed(FenikaAthleteRanksDemoSeeder::class))->toThrow(Exception::class);
    expect(Athlete::count())->toBe(0)->and(FederationSourceRecord::count())->toBe(0)
        ->and(Federation::count())->toBe(1)->and(SportsCategory::count())->toBe(1)->and(User::count())->toBe(1);
})->with(['federation', 'category', 'administrator']);

test('fenika demo rejects production before writing', function () {
    $this->app->instance('env', 'production');
    try {
        expect(fn () => (new FenikaAthleteRanksDemoSeeder)->run())->toThrow(RuntimeException::class, 'La carga solo admite local/testing.');
        expect(Athlete::count())->toBe(0)->and(FederationSourceRecord::count())->toBe(0);
    } finally {
        $this->app->instance('env', 'testing');
    }
});

test('fenika demo rolls back the whole load when calculated scores differ', function () {
    $this->mock(AthletePoints::class)->shouldReceive('forAthletes')->once()->andReturnUsing(fn ($athletes) => $athletes->mapWithKeys(fn ($athlete) => [$athlete->id => ['score_points' => 0, 'is_elite' => false]])->all());
    expect(fn () => $this->seed(FenikaAthleteRanksDemoSeeder::class))->toThrow(RuntimeException::class, 'El cálculo de puntos no coincide');
    expect(Athlete::count())->toBe(0)->and(AthletePerformance::count())->toBe(0)
        ->and(AthleteSeason::count())->toBe(0)->and(FederationSourceRecord::count())->toBe(0);
});
