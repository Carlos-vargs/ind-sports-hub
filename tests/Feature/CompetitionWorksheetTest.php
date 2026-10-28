<?php

use App\Models\Athlete;
use App\Models\Competition;
use App\Models\CompetitionEntry;
use App\Models\CompetitionResult;
use App\Models\Federation;
use App\Models\User;
use App\Services\AthletePoints;
use Database\Seeders\UseCaseRoleSeeder;
use Illuminate\Support\Str;

beforeEach(function () {
    $this->seed(UseCaseRoleSeeder::class);
    $this->federation = Federation::factory()->create();
    $this->event = Competition::create(['federation_id' => $this->federation->id, 'title' => 'Copa ficticia']);
    $athlete = Athlete::factory()->for($this->federation)->create();
    $this->participant = $this->event->participants()->create(['athlete_id' => $athlete->id, 'name' => 'Atleta ficticio', 'role' => 'Atleta', 'status' => 'called']);
    $this->trials = collect(['Arranque', 'Envión', 'Total'])->map(fn ($name) => $this->event->trials()->create(['name' => $name, 'participation_kind' => 'individual']));
    $this->user = User::factory()->create();
    $this->user->assignRole('Encargado de federación');
    $this->user->federations()->attach($this->federation);
    $this->actingAs($this->user);
    $this->endpoint = route('competitions.participants.worksheet.update', [$this->event, $this->participant]);
    $this->reading = route('competitions.participants.worksheet.index', [$this->event, $this->participant]);
    $this->payload = ['request_key' => (string) Str::uuid(), 'add_trial_ids' => [$this->trials[0]->id, $this->trials[1]->id], 'remove_trial_ids' => [], 'rows' => [
        'new_one' => ['id' => null, 'entry_id' => null, 'trial_id' => $this->trials[0]->id, 'phase' => 'Final', 'attempt' => 1, 'mark' => '85', 'unit' => 'kg', 'is_final' => false],
        'new_two' => ['id' => null, 'entry_id' => null, 'trial_id' => $this->trials[0]->id, 'phase' => 'Final', 'attempt' => 2, 'mark' => '90', 'unit' => 'kg', 'is_final' => false],
    ]];
});

test('worksheet saves inscriptions and multiple attempts atomically and replays once', function () {
    $this->patch($this->endpoint, $this->payload)->assertSessionHasNoErrors();
    $this->patch($this->endpoint, $this->payload)->assertSessionHasNoErrors();
    expect(CompetitionEntry::count())->toBe(2)->and(CompetitionResult::count())->toBe(2)
        ->and($this->event->changes()->where('action', 'participant-worksheet')->count())->toBe(1);
    $this->getJson($this->reading)->assertOk()->assertJsonCount(3, 'data')->assertJsonCount(2, 'entries')
        ->assertJsonPath('data.0.entry.has_results', true)->assertJsonPath('data.2.result', null);
    $this->payload['rows']['new_one']['mark'] = '100';
    $this->patch($this->endpoint, $this->payload)->assertSessionHasErrors('request_key');
    expect(CompetitionResult::first()->mark)->toBe('85.0000');
});

test('worksheet rolls back earlier rows and new inscriptions on a later invalid recognition', function () {
    $this->payload['rows']['new_two']['recognized_participant_id'] = $this->participant->id;
    $this->patch($this->endpoint, $this->payload)->assertSessionHasErrors('rows.new_two.recognized_participant_id');
    $this->assertDatabaseCount('competition_entries', 0);
    $this->assertDatabaseCount('competition_results', 0);
    expect($this->event->changes()->count())->toBe(0);
});

test('worksheet validates indexed fields and prevents duplicate medals inside a batch', function () {
    $this->payload['rows']['new_two']['unit'] = '';
    $this->patch($this->endpoint, $this->payload)->assertSessionHasErrors('rows.new_two.unit');
    $this->payload['rows']['new_two']['unit'] = 'kg';
    foreach (['new_one', 'new_two'] as $key) {
        $this->payload['rows'][$key]['is_final'] = true;
        $this->payload['rows'][$key]['medal'] = 'gold';
    }
    $this->patch($this->endpoint, $this->payload)->assertSessionHasErrors('rows.new_one.medal');
    $this->assertDatabaseCount('competition_entries', 0);
    $this->assertDatabaseCount('competition_results', 0);
});

test('worksheet updates only supplied rows and supports a medal move in any row order', function () {
    $this->patch($this->endpoint, $this->payload)->assertSessionHasNoErrors();
    $results = CompetitionResult::orderBy('id')->get();
    $results[0]->update(['is_final' => true, 'medal' => 'gold']);
    $entry = CompetitionEntry::find($results[0]->competition_entry_id);
    $base = ['entry_id' => $entry->id, 'trial_id' => $entry->competition_trial_id, 'phase' => 'Final', 'is_final' => true];
    $this->patch($this->endpoint, ['request_key' => (string) Str::uuid(), 'add_trial_ids' => [], 'remove_trial_ids' => [], 'rows' => [
        'award' => [...$base, 'id' => $results[1]->id, 'medal' => 'silver'],
        'clear' => [...$base, 'id' => $results[0]->id, 'medal' => null],
    ]])->assertSessionHasNoErrors();
    expect($results[0]->fresh()->medal)->toBeNull()->and($results[1]->fresh()->medal)->toBe('silver');
    $this->assertDatabaseCount('competition_entries', 2);
});

test('worksheet preserves concurrent trials and blocks retired additions and removals with results', function () {
    $this->patch($this->endpoint, $this->payload)->assertSessionHasNoErrors();
    $this->patch($this->endpoint, ['request_key' => (string) Str::uuid(), 'add_trial_ids' => [$this->trials[2]->id], 'remove_trial_ids' => [], 'rows' => []])->assertSessionHasNoErrors();
    $this->patch($this->endpoint, ['request_key' => (string) Str::uuid(), 'add_trial_ids' => [], 'remove_trial_ids' => [$this->trials[1]->id], 'rows' => []])->assertSessionHasNoErrors();
    expect(CompetitionEntry::pluck('competition_trial_id')->sort()->values()->all())->toBe([$this->trials[0]->id, $this->trials[2]->id]);
    $this->patch($this->endpoint, ['request_key' => (string) Str::uuid(), 'add_trial_ids' => [], 'remove_trial_ids' => [$this->trials[0]->id], 'rows' => []])->assertSessionHasErrors('remove_trial_ids');
    $this->participant->update(['status' => 'withdrawn']);
    $this->patch($this->endpoint, ['request_key' => (string) Str::uuid(), 'add_trial_ids' => [$this->trials[1]->id], 'remove_trial_ids' => [], 'rows' => []])->assertSessionHasErrors('add_trial_ids');
});

test('worksheet scopes results entries and collective membership to this athlete', function () {
    $team = $this->event->trials()->create(['name' => 'Equipo', 'participation_kind' => 'team']);
    $entry = $team->entries()->create(['name' => 'Equipo ficticio']);
    $entry->members()->create(['competition_participant_id' => $this->participant->id, 'name' => $this->participant->name]);
    $teamRow = ['entry_id' => $entry->id, 'trial_id' => $team->id, 'phase' => 'Final', 'is_final' => true, 'recognized_participant_id' => $this->participant->id];
    $this->patch($this->endpoint, ['request_key' => (string) Str::uuid(), 'add_trial_ids' => [], 'remove_trial_ids' => [], 'rows' => ['team' => $teamRow]])->assertSessionHasNoErrors();
    $outsider = $this->event->participants()->create(['athlete_id' => Athlete::factory()->for($this->federation)->create()->id, 'name' => 'Otro atleta', 'role' => 'Atleta', 'status' => 'called']);
    $foreignEntry = $this->trials[0]->entries()->create(['name' => 'Otro']);
    $foreignEntry->members()->create(['competition_participant_id' => $outsider->id, 'name' => $outsider->name]);
    $result = $foreignEntry->results()->create(['phase' => 'Final', 'is_final' => false]);
    $this->payload['rows']['new_one']['entry_id'] = $foreignEntry->id;
    $this->payload['rows']['new_one']['id'] = $result->id;
    $this->patch($this->endpoint, $this->payload)->assertSessionHasErrors('rows.new_one.trial_id');
    $this->getJson($this->reading)->assertOk()->assertJsonCount(1, 'data');
});

test('worksheet paginates result rows and checks federation and update permission', function () {
    $this->patch($this->endpoint, $this->payload)->assertSessionHasNoErrors();
    $entry = CompetitionEntry::firstOrFail();
    for ($i = 0; $i < 15; $i++) {
        $entry->results()->create(['phase' => 'Intento', 'is_final' => false]);
    }
    $this->getJson($this->reading)->assertOk()->assertJsonCount(12, 'data')->assertJsonPath('total', 18)->assertJsonPath('last_page', 2);
    $this->getJson($this->reading.'?page=2')->assertOk()->assertJsonCount(6, 'data');
    $other = Competition::create(['federation_id' => $this->federation->id, 'title' => 'Otro evento']);
    $this->getJson(route('competitions.participants.worksheet.index', [$other, $this->participant]))->assertNotFound();
    $this->user->federations()->detach();
    $this->getJson($this->reading)->assertForbidden();
    $this->patch($this->endpoint, $this->payload)->assertForbidden();
    $this->user->federations()->attach($this->federation);
    $this->user->syncRoles([]);
    $this->user->givePermissionTo('competitions.view');
    $this->getJson($this->reading)->assertOk();
    $this->patch($this->endpoint, $this->payload)->assertForbidden();
});

test('worksheet validation messages use readable names without exposing row identifiers', function () {
    $key = 'new_'.Str::uuid();
    $row = $this->payload['rows']['new_one'];
    $this->payload['rows'] = [$key => [...$row, 'attempt' => 'texto', 'position' => 'abc', 'mark' => 'invalida', 'unit' => '', 'phase' => '']];
    $response = $this->patchJson($this->endpoint, $this->payload)->assertUnprocessable()
        ->assertJsonValidationErrors(["rows.$key.attempt", "rows.$key.position", "rows.$key.mark", "rows.$key.unit", "rows.$key.phase"]);
    foreach ($response->json('errors') as $messages) {
        foreach ($messages as $message) {
            expect($message)->not->toContain('rows.', $key, 'entry_', 'trial_id');
        }
    }
    expect($response->json('errors')["rows.$key.position"][0])->toContain('posición');
    expect($response->json('errors')["rows.$key.attempt"][0])->toContain('intento');
    $this->assertDatabaseCount('competition_entries', 0);
    $this->assertDatabaseCount('competition_results', 0);
});

test('worksheet deletes results and linked history once while keeping inscriptions and unrelated history', function () {
    $this->patch($this->endpoint, $this->payload)->assertSessionHasNoErrors();
    $results = CompetitionResult::orderBy('id')->get();
    $athlete = $this->participant->athlete;
    $history = $athlete->performances()->create(['federation_id' => $this->federation->id, 'year' => 2026, 'scope' => 'national', 'gold_medals' => 1, 'achievements' => 'Declaración completa', 'competition_result_id' => $results[0]->id]);
    $unrelated = $athlete->performances()->create(['federation_id' => $this->federation->id, 'year' => 2020, 'achievements' => 'Conservar']);
    $this->getJson($this->reading)->assertOk()->assertJsonPath('data.0.can_delete_result', true)
        ->assertJsonPath('data.0.linked_history.0.id', $history->id)
        ->assertJsonPath('data.0.linked_history.0.athlete_name', trim($athlete->first_name.' '.$athlete->last_name))
        ->assertJsonPath('data.0.linked_history.0.year', 2026);
    $payload = ['request_key' => (string) Str::uuid(), 'add_trial_ids' => [], 'remove_trial_ids' => [], 'delete_result_ids' => $results->pluck('id')->all(), 'rows' => []];
    $this->patch($this->endpoint, $payload)->assertSessionHasNoErrors();
    $this->patch($this->endpoint, $payload)->assertSessionHasNoErrors();
    $this->assertDatabaseCount('competition_results', 0);
    $this->assertDatabaseCount('competition_entries', 2);
    $this->assertDatabaseMissing('athlete_performances', ['id' => $history->id]);
    $this->assertDatabaseHas('athlete_performances', ['id' => $unrelated->id]);
    $this->getJson($this->reading)->assertOk()->assertJsonPath('data.0.result', null)->assertJsonPath('data.0.entry.has_results', false);
    $audit = $this->event->changes()->latest('id')->first();
    expect($audit->before['deleted_results'])->toHaveCount(2)
        ->and($audit->before['deleted_history'][0]['achievements'])->toBe('Declaración completa')
        ->and($audit->after['deleted_history_ids'])->toBe([$history->id])
        ->and($this->event->changes()->count())->toBe(2)
        ->and(app(AthletePoints::class)->forAthletes(collect([$athlete]))[$athlete->id]['score_points'])->toBe(0);
});

test('worksheet requires athlete update permission before deleting linked declarations', function () {
    $this->patch($this->endpoint, $this->payload)->assertSessionHasNoErrors();
    $result = CompetitionResult::firstOrFail();
    $history = $this->participant->athlete->performances()->create(['federation_id' => $this->federation->id, 'year' => 2026, 'competition_result_id' => $result->id]);
    $this->user->syncRoles([]);
    $this->user->givePermissionTo(['competitions.view', 'competitions.update']);
    $payload = ['request_key' => (string) Str::uuid(), 'add_trial_ids' => [], 'remove_trial_ids' => [], 'delete_result_ids' => [$result->id], 'rows' => []];
    $this->getJson($this->reading)->assertOk()->assertJsonPath('data.0.can_delete_result', false);
    $this->patch($this->endpoint, $payload)->assertSessionHasErrors('delete_result_ids');
    expect($history->fresh())->not->toBeNull()->and($result->fresh())->not->toBeNull();
    $unlinked = CompetitionResult::whereKeyNot($result->id)->firstOrFail();
    $this->patch($this->endpoint, [...$payload, 'request_key' => (string) Str::uuid(), 'delete_result_ids' => [$unlinked->id]])->assertSessionHasNoErrors();
    $this->user->givePermissionTo('athletes.update');
    $this->patch($this->endpoint, $payload)->assertSessionHasNoErrors();
    $this->assertDatabaseMissing('competition_results', ['id' => $result->id]);
});

test('worksheet rolls back deletions and linked history if any later row fails', function () {
    $this->patch($this->endpoint, $this->payload)->assertSessionHasNoErrors();
    $result = CompetitionResult::firstOrFail();
    $history = $this->participant->athlete->performances()->create(['federation_id' => $this->federation->id, 'year' => 2026, 'competition_result_id' => $result->id]);
    $payload = ['request_key' => (string) Str::uuid(), 'add_trial_ids' => [$this->trials[2]->id], 'remove_trial_ids' => [], 'delete_result_ids' => [$result->id], 'rows' => [
        'invalid' => ['trial_id' => $this->trials[2]->id, 'phase' => 'Final', 'is_final' => false, 'recognized_participant_id' => $this->participant->id],
    ]];
    $this->patch($this->endpoint, $payload)->assertSessionHasErrors('rows.invalid.recognized_participant_id');
    expect($result->fresh())->not->toBeNull()->and($history->fresh())->not->toBeNull();
    $this->assertDatabaseCount('competition_entries', 2);
    $this->assertDatabaseCount('competition_results', 2);
    expect($this->event->changes()->count())->toBe(1);
});

test('worksheet rejects duplicate conflicting missing and foreign result deletions', function () {
    $this->patch($this->endpoint, $this->payload)->assertSessionHasNoErrors();
    $result = CompetitionResult::firstOrFail();
    $base = ['request_key' => (string) Str::uuid(), 'add_trial_ids' => [], 'remove_trial_ids' => [], 'rows' => []];
    $this->patch($this->endpoint, [...$base, 'delete_result_ids' => [$result->id, $result->id]])->assertSessionHasErrors('delete_result_ids.0');
    $this->patch($this->endpoint, [...$base, 'delete_result_ids' => [$result->id], 'rows' => ['conflict' => [...$this->payload['rows']['new_one'], 'id' => $result->id]]])->assertSessionHasErrors('delete_result_ids');
    $this->patch($this->endpoint, [...$base, 'delete_result_ids' => [999999]])->assertSessionHasErrors('delete_result_ids');
    $foreign = Competition::create(['federation_id' => Federation::factory()->create()->id, 'title' => 'Competencia ajena']);
    $trial = $foreign->trials()->create(['name' => 'Otra prueba', 'participation_kind' => 'individual']);
    $entry = $trial->entries()->create(['name' => 'Otra participación']);
    $other = $entry->results()->create(['phase' => 'Final', 'is_final' => false]);
    $this->patch($this->endpoint, [...$base, 'delete_result_ids' => [$other->id]])->assertSessionHasErrors('delete_result_ids');
    $outsider = $this->event->participants()->create(['athlete_id' => Athlete::factory()->for($this->federation)->create()->id, 'name' => 'Otro atleta', 'role' => 'Atleta', 'status' => 'called']);
    $entry = $this->trials[0]->entries()->create(['name' => 'Otra inscripción']);
    $entry->members()->create(['competition_participant_id' => $outsider->id, 'name' => $outsider->name]);
    $unowned = $entry->results()->create(['phase' => 'Final', 'is_final' => false]);
    $this->patch($this->endpoint, [...$base, 'delete_result_ids' => [$unowned->id]])->assertSessionHasErrors('delete_result_ids');
    expect($result->fresh())->not->toBeNull()->and($other->fresh())->not->toBeNull()->and($unowned->fresh())->not->toBeNull();
    $foreignAthlete = Athlete::factory()->create(['federation_id' => $foreign->federation_id]);
    $foreignHistory = $foreignAthlete->performances()->create(['federation_id' => $foreign->federation_id, 'year' => 2026, 'competition_result_id' => $result->id]);
    $this->getJson($this->reading)->assertOk()->assertJsonCount(0, 'data.0.linked_history');
    $this->patch($this->endpoint, [...$base, 'delete_result_ids' => [$result->id]])->assertSessionHasErrors('delete_result_ids');
    expect($foreignHistory->fresh())->not->toBeNull();

});

test('worksheet deletes a shared team result and validates medals against remaining batch state', function () {
    $team = $this->event->trials()->create(['name' => 'Equipo', 'participation_kind' => 'team']);
    $entry = $team->entries()->create(['name' => 'Equipo ficticio']);
    $entry->members()->create(['competition_participant_id' => $this->participant->id, 'name' => $this->participant->name]);
    $old = $entry->results()->create(['phase' => 'Final', 'is_final' => true, 'medal' => 'gold']);
    $this->patch($this->endpoint, ['request_key' => (string) Str::uuid(), 'add_trial_ids' => [], 'remove_trial_ids' => [], 'delete_result_ids' => [$old->id], 'rows' => [
        'replacement' => ['trial_id' => $team->id, 'entry_id' => $entry->id, 'phase' => 'Final corregida', 'is_final' => true, 'medal' => 'silver'],
    ]])->assertSessionHasNoErrors();
    $this->assertDatabaseMissing('competition_results', ['id' => $old->id]);
    $this->assertDatabaseHas('competition_results', ['competition_entry_id' => $entry->id, 'medal' => 'silver']);
    $this->assertDatabaseCount('competition_entry_members', 1);
});
