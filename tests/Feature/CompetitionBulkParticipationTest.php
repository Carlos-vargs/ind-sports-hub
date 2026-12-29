<?php

use App\Models\Athlete;
use App\Models\Competition;
use App\Models\CompetitionEntry;
use App\Models\Federation;
use App\Models\NationalTeam;
use App\Models\SportsCategory;
use App\Models\User;
use Database\Seeders\UseCaseRoleSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

beforeEach(function () {
    $this->seed(UseCaseRoleSeeder::class);
    $this->federation = Federation::factory()->create();
    $this->event = Competition::create(['federation_id' => $this->federation->id, 'title' => 'Copa ficticia', 'scheduled_on' => '2026-09-26']);
    $this->athletes = Athlete::factory()->count(5)->for($this->federation)->create();
    $this->trials = collect(['Arranque', 'Envión', 'Total'])->map(fn ($name) => $this->event->trials()->create(['name' => $name, 'participation_kind' => 'individual']));
    $this->user = User::factory()->create();
    $this->user->assignRole('Encargado de federación');
    $this->user->federations()->attach($this->federation);
    $this->actingAs($this->user);
    $this->payload = ['request_key' => (string) Str::uuid(), 'athlete_ids' => $this->athletes->modelKeys(), 'assignments' => $this->trials->map(fn ($t) => ['trial_id' => $t->id, 'athlete_ids' => $this->athletes->modelKeys()])->all(), 'teams' => []];
});

test('bulk creates five calls and fifteen entries once with audit and stable retries', function () {
    $this->post(route('competitions.participation.store', $this->event), $this->payload)->assertSessionHasNoErrors()->assertSessionHas('bulkSummary.entries_created', 15);
    expect($this->event->participants()->count())->toBe(5)->and($this->event->participants()->where('status', 'called')->count())->toBe(5)->and(CompetitionEntry::count())->toBe(15);
    $this->post(route('competitions.participation.store', $this->event), $this->payload)->assertSessionHasNoErrors();
    expect($this->event->changes()->where('action', 'bulk-participation')->count())->toBe(1)->and(CompetitionEntry::count())->toBe(15);
    $this->payload['request_key'] = (string) Str::uuid();
    $participant = $this->event->participants()->first();
    $participant->update(['status' => 'participated']);
    $this->post(route('competitions.participation.store', $this->event), $this->payload)->assertSessionHasNoErrors()->assertSessionHas('bulkSummary.participants_omitted', 5)->assertSessionHas('bulkSummary.entries_omitted', 15);
    expect($participant->fresh()->status)->toBe('participated')->and(CompetitionEntry::count())->toBe(15);
    $this->payload['assignments'] = [];
    $this->post(route('competitions.participation.store', $this->event), $this->payload)->assertSessionHasErrors('athlete_ids');
});

test('pagination serves twelve safe candidates and supports category team and event status', function () {
    Athlete::factory()->count(195)->for($this->federation)->create();
    Athlete::factory()->create();
    $category = SportsCategory::create(['federation_id' => $this->federation->id, 'category_key' => '60', 'discipline' => 'Pesas', 'name' => '60 kg']);
    $athlete = $this->athletes[0];
    $athlete->update(['category_id' => $category->id, 'first_name' => 'Visible', 'last_name' => 'Ficticio']);
    $team = NationalTeam::create(['federation_id' => $this->federation->id, 'name' => 'Preselección ficticia', 'kind' => 'preselection', 'is_active' => true]);
    $team->memberships()->create(['athlete_id' => $athlete->id]);
    $this->event->participants()->create(['athlete_id' => $athlete->id, 'name' => 'Visible Ficticio', 'role' => 'Atleta', 'status' => 'called']);
    $response = $this->getJson(route('competitions.participation.candidates', $this->event))->assertOk()->assertJsonCount(12, 'data')->assertJsonPath('total', 200);
    foreach ($response->json('data') as $row) {
        expect(array_keys($row))->toBe(['id', 'name', 'category_id', 'category', 'participant_id', 'status', 'trial_ids']);
    }
    $this->getJson(route('competitions.participation.candidates', [$this->event, 'page' => 2]))->assertJsonCount(12, 'data')->assertJsonPath('current_page', 2);
    $this->getJson(route('competitions.participation.candidates', [$this->event, 'q' => 'visible ficticio', 'category_id' => $category->id, 'team_id' => $team->id, 'status' => 'called']))->assertJsonPath('total', 1)->assertJsonPath('data.0.id', $athlete->id);
    $this->getJson(route('competitions.participation.candidates', [$this->event, 'status' => 'available']))->assertJsonPath('total', 199);
    $this->get(route('competitions.show', $this->event))->assertInertia(fn ($page) => $page->missing('participants')->missing('trials')->missing('athletes')->missing('legacyPerformances'));
});

test('trial queries summarize results and load phases only in entry detail', function () {
    $this->post(route('competitions.participation.store', $this->event), $this->payload)->assertSessionHasNoErrors();
    $entry = CompetitionEntry::orderBy('name')->orderBy('id')->firstOrFail();
    $entry->results()->create(['phase' => 'Intento', 'is_final' => false, 'mark' => 80]);
    $entry->results()->create(['phase' => 'Final', 'is_final' => true, 'mark' => 90]);
    $this->getJson(route('competitions.participation.trials', $this->event))->assertOk()->assertJsonPath('data.0.entries_count', 5)->assertJsonPath('data.0.results_count', 2)->assertJsonMissingPath('data.0.entries');
    $this->getJson(route('competitions.participation.trial', [$this->event, $entry->trial]))->assertOk()->assertJsonCount(1, 'entries.data.0.results')->assertJsonPath('entries.data.0.results.0.phase', 'Final');
    $this->getJson(route('competitions.participation.entry', [$this->event, $entry]))->assertOk()->assertJsonCount(2, 'results.data');
});

test('unknown and different athlete categories do not restrict trial eligibility', function () {
    $category = SportsCategory::create(['federation_id' => $this->federation->id, 'category_key' => '70', 'discipline' => 'Pesas', 'name' => '70 kg']);
    $this->trials[0]->update(['category_id' => $category->id]);
    $this->post(route('competitions.participation.store', $this->event), $this->payload)->assertSessionHasNoErrors();
    expect(CompetitionEntry::count())->toBe(15);
});

test('withdrawals duplicates unselected members and excessive batches are atomic errors', function () {
    $this->event->participants()->create(['athlete_id' => $this->athletes[0]->id, 'name' => 'Retirado ficticio', 'role' => 'Atleta', 'status' => 'withdrawn']);
    $this->post(route('competitions.participation.store', $this->event), $this->payload)->assertSessionHasErrors('athlete_ids');
    expect(CompetitionEntry::count())->toBe(0)->and($this->event->participants()->count())->toBe(1);
    $this->event->participants()->update(['status' => 'called']);
    $invalid = $this->payload;
    $invalid['assignments'][0]['athlete_ids'][] = $this->athletes[0]->id;
    $this->post(route('competitions.participation.store', $this->event), $invalid)->assertSessionHasErrors('assignments.0.athlete_ids');
    $invalid = $this->payload;
    $invalid['athlete_ids'] = [$this->athletes[0]->id];
    $this->post(route('competitions.participation.store', $this->event), $invalid)->assertSessionHasErrors('assignments.0.athlete_ids');
    $invalid['athlete_ids'] = range(1, 101);
    $this->post(route('competitions.participation.store', $this->event), $invalid)->assertSessionHasErrors('athlete_ids');
    expect(CompetitionEntry::count())->toBe(0);
});

test('federation scope and permissions protect all queries and bulk references', function () {
    $other = Federation::factory()->create();
    $event = Competition::create(['federation_id' => $other->id, 'title' => 'Otro evento']);
    $foreign = Athlete::factory()->for($other)->create();
    foreach (['candidates', 'participants', 'people', 'trials'] as $endpoint) {
        $this->getJson(route('competitions.participation.'.$endpoint, $event))->assertForbidden();
    }
    $invalid = $this->payload;
    $invalid['athlete_ids'][] = $foreign->id;
    $this->post(route('competitions.participation.store', $this->event), $invalid)->assertSessionHasErrors('athlete_ids.5');
    $foreignTrial = $event->trials()->create(['name' => 'Ajena', 'participation_kind' => 'individual']);
    $invalid = $this->payload;
    $invalid['assignments'][0]['trial_id'] = $foreignTrial->id;
    $this->post(route('competitions.participation.store', $this->event), $invalid)->assertSessionHasErrors('assignments.0.trial_id');
    $this->getJson(route('competitions.participation.trial', [$this->event, $foreignTrial]))->assertNotFound();
    $this->user->syncRoles([]);
    $this->post(route('competitions.participation.store', $this->event), $this->payload)->assertForbidden();
    expect(CompetitionEntry::count())->toBe(0);
});

test('explicit team rosters are reused and never replaced after results', function () {
    $trial = $this->event->trials()->create(['name' => 'Equipos', 'participation_kind' => 'team']);
    $data = [...$this->payload, 'assignments' => [], 'teams' => [['trial_id' => $trial->id, 'name' => 'Equipo ficticio', 'national_team_id' => null, 'athlete_ids' => $this->athletes->modelKeys()]]];
    $this->post(route('competitions.participation.store', $this->event), $data)->assertSessionHasNoErrors();
    $entry = CompetitionEntry::firstOrFail();
    $entry->results()->create(['phase' => 'Final', 'is_final' => true, 'medal' => 'gold']);
    $data['request_key'] = (string) Str::uuid();
    $this->post(route('competitions.participation.store', $this->event), $data)->assertSessionHasNoErrors()->assertSessionHas('bulkSummary.entries_omitted', 1);
    array_pop($data['teams'][0]['athlete_ids']);
    $data['request_key'] = (string) Str::uuid();
    $this->post(route('competitions.participation.store', $this->event), $data)->assertSessionHasErrors('teams.0.name');
    $this->patch(route('competitions.entries.update', [$this->event, $entry]), ['competition_trial_id' => $trial->id, 'name' => 'Equipo', 'participant_ids' => [$entry->members()->first()->competition_participant_id]])->assertStatus(422);
    expect($entry->members()->count())->toBe(5)->and(CompetitionEntry::count())->toBe(1);
});

test('database failure rolls back calls entries and audit together', function () {
    DB::unprepared("CREATE TRIGGER reject_bulk_entries BEFORE INSERT ON competition_entries BEGIN SELECT RAISE(ABORT, 'fixture failure'); END");
    $this->withoutExceptionHandling();
    try {
        $this->post(route('competitions.participation.store', $this->event), $this->payload);
        $this->fail('Expected a database failure');
    } catch (QueryException $error) {
        expect($error->getMessage())->toContain('fixture failure');
    }
    expect($this->event->participants()->count())->toBe(0)->and(CompetitionEntry::count())->toBe(0)->and($this->event->changes()->count())->toBe(0);
});

test('call only batches and explicit reactivation preserve existing participants', function () {
    $data = [...$this->payload, 'assignments' => []];
    $this->post(route('competitions.participation.store', $this->event), $data)->assertSessionHasNoErrors();
    expect($this->event->participants()->count())->toBe(5)->and(CompetitionEntry::count())->toBe(0);
    $p = $this->event->participants()->first();
    $p->update(['status' => 'withdrawn']);
    $this->patch(route('competitions.participants.update', [$this->event, $p]), ['athlete_id' => $p->athlete_id, 'role' => 'Atleta', 'status' => 'called'])->assertSessionHasNoErrors();
    $data['request_key'] = (string) Str::uuid();
    $data['assignments'] = $this->payload['assignments'];
    $this->post(route('competitions.participation.store', $this->event), $data)->assertSessionHasNoErrors()->assertSessionHas('bulkSummary.participants_omitted', 5);
    expect(CompetitionEntry::count())->toBe(15);
});

test('bulk rejects wrong participation kinds and foreign team references', function () {
    $trial = $this->event->trials()->create(['name' => 'Equipo', 'participation_kind' => 'team']);
    $data = $this->payload;
    $data['assignments'][0]['trial_id'] = $trial->id;
    $this->post(route('competitions.participation.store', $this->event), $data)->assertSessionHasErrors('assignments.0.trial_id');
    $team = NationalTeam::create(['federation_id' => Federation::factory()->create()->id, 'name' => 'Selección ajena', 'kind' => 'selection', 'is_active' => true]);
    $data = [...$this->payload, 'teams' => [['trial_id' => $trial->id, 'name' => 'Equipo', 'national_team_id' => $team->id, 'athlete_ids' => $this->athletes->modelKeys()]]];
    $this->post(route('competitions.participation.store', $this->event), $data)->assertSessionHasErrors('teams.0.national_team_id');
    $data['teams'][0]['national_team_id'] = null;
    $data['teams'][0]['trial_id'] = $this->trials[0]->id;
    $this->post(route('competitions.participation.store', $this->event), $data)->assertSessionHasErrors('teams.0.trial_id');
    expect($this->event->participants()->count())->toBe(0)->and(CompetitionEntry::count())->toBe(0);
});
