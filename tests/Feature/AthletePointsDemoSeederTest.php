<?php

use App\Models\Athlete;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\FederationSourceRecord;
use App\Models\User;
use App\Services\AthletePoints;
use Database\Seeders\AthletePointsDemoSeeder;
use Database\Seeders\UseCaseRoleSeeder;

beforeEach(function () {
    $this->travelTo(now()->setDate(2026, 10, 9)->startOfDay());
    $this->seed(UseCaseRoleSeeder::class);
});

it('loads complete test flows with visible elite cards without duplicating or touching existing athletes', function () {
    User::factory()->create()->assignRole('Administrador');
    $existing = Athlete::factory()->create(['age' => 27]);
    $this->seed(AthletePointsDemoSeeder::class);
    $refs = FederationSourceRecord::where('source', AthletePointsDemoSeeder::SOURCE)->get()->keyBy('external_key');
    $federation = Federation::findOrFail($refs['federation']->model_id);
    $athletes = $federation->athletes()->get();
    $scores = app(AthletePoints::class)->forAthletes($athletes);
    foreach ([1 => [100, true], 2 => [95, false], 3 => [100, false], 4 => [160, false], 5 => [144, false], 6 => [40, false], 7 => [0, false], 8 => [110, true]] as $number => [$points, $elite]) {
        $id = $refs['athlete-'.$number]->model_id;
        expect($scores[$id]['score_points'])->toBe($points)->and($scores[$id]['is_elite'])->toBe($elite);
    }
    expect($athletes)->toHaveCount(8)->and($federation->competitions()->count())->toBe(6)->and($federation->competitions()->where('is_simulated', true)->count())->toBe(1);
    foreach ($federation->competitions as $event) {
        expect($event->status)->toBe('completed')->and($event->changes()->where('after->status', 'called')->exists())->toBeTrue()
            ->and($event->changes()->where('action', 'result')->exists())->toBeTrue()
            ->and($event->changes()->where('after->status', 'completed')->exists())->toBeTrue();
    }
    $teamEvent = Competition::findOrFail($refs['event-Relevo nacional']->model_id);
    $registration = $teamEvent->changes()->where('action', 'entry')->firstOrFail();
    $withdrawal = $teamEvent->changes()->where('after->status', 'withdrawn')->firstOrFail();
    expect($registration->created_at->lt($withdrawal->created_at))->toBeTrue();
    $athlete = Athlete::findOrFail($refs['athlete-1']->model_id);
    $athlete->update(['last_name' => 'Edición manual ficticia']);
    $count = $refs->count();
    $this->seed(AthletePointsDemoSeeder::class);
    expect(FederationSourceRecord::count())->toBe($count)->and($athlete->fresh()->last_name)->toBe('Edición manual ficticia')
        ->and($existing->fresh()->age)->toBe(27)->and(User::count())->toBe(1)->and(Athlete::count())->toBe(9);
});

it('requires an existing administrator and refuses incomplete reloads', function () {
    expect(fn () => $this->seed(AthletePointsDemoSeeder::class))->toThrow(RuntimeException::class);
    expect(Federation::count())->toBe(0)->and(Athlete::count())->toBe(0);
    User::factory()->create()->assignRole('Administrador');
    $this->seed(AthletePointsDemoSeeder::class);
    FederationSourceRecord::where('source', AthletePointsDemoSeeder::SOURCE)->where('external_key', 'complete')->delete();
    expect(fn () => $this->seed(AthletePointsDemoSeeder::class))->toThrow(RuntimeException::class);
    expect(Athlete::count())->toBe(8)->and(Competition::count())->toBe(6);
});
