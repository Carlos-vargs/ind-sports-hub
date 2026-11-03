<?php

use App\Models\Athlete;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\User;
use App\Services\AthletePoints;
use Database\Seeders\UseCaseRoleSeeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

function pointEvent(Athlete $athlete, string $scope = 'national', int $position = 1): Competition
{
    $event = Competition::create(['federation_id' => $athlete->federation_id, 'title' => 'Evento ficticio', 'scheduled_on' => today(), 'date_precision' => 'exact', 'status' => 'completed', 'activity_kind' => 'competition', 'scope' => $scope, 'is_simulated' => false]);
    $participant = $event->participants()->create(['athlete_id' => $athlete->id, 'name' => 'Atleta ficticio', 'role' => 'Atleta', 'status' => 'participated']);
    $entry = $event->trials()->create(['name' => 'Prueba ficticia', 'participation_kind' => 'individual'])->entries()->create(['name' => 'Inscripción ficticia']);
    $entry->members()->create(['competition_participant_id' => $participant->id, 'name' => 'Atleta ficticio']);
    $entry->results()->create(['phase' => 'Final', 'is_final' => true, 'position' => $position]);

    return $event;
}

beforeEach(function () {
    $this->travelTo(now()->setDate(2026, 10, 9)->setTime(12, 0));
    $this->service = app(AthletePoints::class);
});

it('uses the institutional birthday and excludes tomorrow events before local midnight', function () {
    $this->travelTo(Carbon::parse('2026-10-09 02:00:00', 'UTC'));
    $athlete = Athlete::factory()->create(['birth_date' => '1996-10-09']);
    $athlete->performances()->create(['year' => 2026, 'scope' => 'international', 'gold_medals' => 5]);
    pointEvent($athlete, 'international');
    expect($this->service->forAthletes(collect([$athlete]))[$athlete->id]['score_points'])->toBe(400);
    $this->travelTo(Carbon::parse('2026-10-09 06:00:00', 'UTC'));
    expect($this->service->forAthletes(collect([$athlete]))[$athlete->id]['score_points'])->toBe(456);
});

it('calculates elite from event scope and preserves declared status', function () {
    $athlete = Athlete::factory()->create(['age' => 29, 'is_high_performance' => false]);
    pointEvent($athlete, 'international');
    pointEvent($athlete, 'national', 3);
    expect($this->service->forAthletes(collect([$athlete]))[$athlete->id])->toBe(['score_points' => 100, 'is_elite' => true, 'score_age_known' => true]);
    $athlete->update(['age' => 30]);
    expect($this->service->forAthletes(collect([$athlete]))[$athlete->id]['score_points'])->toBe(95)
        ->and($athlete->fresh()->is_high_performance)->toBeFalse();
});

it('requires a recent national podium and a known age', function () {
    $athlete = Athlete::factory()->create(['age' => null, 'birth_date' => null]);
    $record = $athlete->performances()->create(['year' => 2026, 'scope' => 'municipal', 'gold_medals' => 10]);
    $score = $this->service->forAthletes(collect([$athlete]))[$athlete->id];
    expect($score['score_points'])->toBe(100)->and($score['is_elite'])->toBeFalse()->and($score['score_age_known'])->toBeFalse();
    $athlete->update(['age' => 22]);
    expect($this->service->forAthletes(collect([$athlete]))[$athlete->id]['is_elite'])->toBeFalse();
    $record->update(['scope' => 'international', 'gold_medals' => 2, 'year' => 2024]);
    expect($this->service->forAthletes(collect([$athlete]))[$athlete->id]['is_elite'])->toBeFalse();
});

it('applies age boundaries and prioritizes birth date', function (int $age, int $expected) {
    $athlete = Athlete::factory()->create(['age' => 18, 'birth_date' => today()->subYears($age)]);
    $athlete->performances()->create(['year' => 2026, 'scope' => 'international', 'gold_medals' => 5]);
    expect($this->service->forAthletes(collect([$athlete]))[$athlete->id]['score_points'])->toBe($expected);
})->with([[29, 400], [30, 380], [39, 380], [40, 360], [49, 360], [50, 340]]);

it('weights years and truncates only once after summing', function () {
    $athlete = Athlete::factory()->create(['age' => 35]);
    foreach ([2026, 2025, 2024, 2023, 2022, 2021, 2027] as $year) {
        $athlete->performances()->create(['year' => $year, 'scope' => 'municipal', 'bronze_medals' => 1]);
    }
    // (4 + 3.2 + 2.4 + 1.6 + .8) * .95 = 11.4, not a sum of individually truncated values.
    expect($this->service->forAthletes(collect([$athlete]))[$athlete->id]['score_points'])->toBe(11);
    $this->travelTo(today()->setDate(2027, 1, 1));
    expect($this->service->forAthletes(collect([$athlete]))[$athlete->id]['score_points'])->toBe(11);
});

it('counts best event only and ignores unscoped historical text', function () {
    $athlete = Athlete::factory()->create(['age' => 22]);
    $event = pointEvent($athlete, 'international');
    $entry = $event->trials()->first()->entries()->first();
    $result = $entry->results()->first();
    $entry->results()->create(['phase' => 'Otra final', 'is_final' => true, 'medal' => 'silver', 'position' => 2]);
    $entry->results()->create(['phase' => 'Intento', 'is_final' => false, 'medal' => 'gold']);
    $athlete->performances()->create(['year' => 2026, 'gold_medals' => 10, 'achievements' => 'Texto ficticio no interpretable']);
    expect($this->service->forAthletes(collect([$athlete]))[$athlete->id]['score_points'])->toBe(80);
});

it('scores effective team members and restricts individual recognition', function () {
    $athlete = Athlete::factory()->create(['age' => 22]);
    $other = Athlete::factory()->create(['federation_id' => $athlete->federation_id, 'age' => 22]);
    $event = pointEvent($athlete, 'national', 3);
    $entry = $event->trials()->first()->entries()->first();
    $entry->trial->update(['participation_kind' => 'team']);
    $participant = $event->participants()->create(['athlete_id' => $other->id, 'name' => 'Otro ficticio', 'role' => 'Atleta', 'status' => 'participated']);
    $entry->members()->create(['competition_participant_id' => $participant->id, 'name' => 'Otro ficticio']);
    $entry->results()->create(['phase' => 'Reconocimiento', 'is_final' => true, 'position' => 1, 'recognized_participant_id' => $participant->id]);
    $scores = $this->service->forAthletes(collect([$athlete, $other]));
    expect($scores[$athlete->id]['score_points'])->toBe(20)->and($scores[$other->id]['score_points'])->toBe(40);
    foreach (['called', 'withdrawn'] as $status) {
        $participant->update(['status' => $status]);
        expect($this->service->forAthletes(collect([$other]))[$other->id]['score_points'])->toBe(0);
    }
});

it('excludes simulations incomplete cancelled future and contradictory results', function () {
    $athlete = Athlete::factory()->create(['age' => 22]);
    foreach ([['is_simulated' => true], ['status' => 'planned'], ['status' => 'cancelled'], ['date_precision' => 'unknown'], ['scope' => null], ['scheduled_on' => today()->addDay(), 'ends_on' => today()->addDay()]] as $changes) {
        pointEvent($athlete)->update($changes);
    }
    $event = pointEvent($athlete);
    $event->trials()->first()->entries()->first()->results()->first()->update(['position' => 2, 'medal' => 'gold']);
    expect($this->service->forAthletes(collect([$athlete]))[$athlete->id]['score_points'])->toBe(0);
});

it('batches queries independently of page size', function () {
    $athletes = Athlete::factory()->count(20)->create();
    DB::enableQueryLog();
    DB::flushQueryLog();
    $this->service->forAthletes($athletes);
    $queries = count(DB::getQueryLog());
    DB::disableQueryLog();
    expect($queries)->toBe(2)->and($this->service->forAthletes(collect()))->toBe([]);
});

it('integrates cards and scope editing with existing federation permissions', function () {
    $this->seed(UseCaseRoleSeeder::class);
    $user = User::factory()->create()->assignRole('Encargado de federación');
    $federation = Federation::factory()->create();
    $user->federations()->attach($federation);
    $athlete = Athlete::factory()->create(['federation_id' => $federation->id, 'age' => 25]);
    $url = '/federations/'.$federation->id.'/athletes/'.$athlete->id.'/performances';
    $this->actingAs($user)->post($url, ['year' => 2026, 'scope' => 'international', 'gold_medals' => 2])->assertSessionHasNoErrors()->assertRedirect();
    $this->get('/athletes')->assertInertia(fn ($page) => $page->where('athletes.data.0.score_points', 160)->where('athletes.data.0.is_elite', true)->missing('athletes.data.0.birth_date'));
    $this->get('/federations/'.$federation->id)->assertInertia(fn ($page) => $page->where('athletesPage.data.0.score_points', 160));
    $this->post($url, ['year' => 2026, 'scope' => 'invalid', 'gold_medals' => 1])->assertSessionHasErrors('scope');
    $other = Federation::factory()->create();
    $foreign = Athlete::factory()->create(['federation_id' => $other->id]);
    $this->get('/federations/'.$other->id)->assertForbidden();
    $this->post('/federations/'.$other->id.'/athletes/'.$foreign->id.'/performances', ['year' => 2026, 'scope' => 'national', 'gold_medals' => 1])->assertForbidden();
});
