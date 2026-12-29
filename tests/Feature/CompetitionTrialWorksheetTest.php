<?php

use App\Models\Athlete;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\NationalTeam;
use App\Models\User;
use Database\Seeders\UseCaseRoleSeeder;
use Illuminate\Support\Str;

beforeEach(function () {
    $this->seed(UseCaseRoleSeeder::class);
    $this->federation = Federation::factory()->create();
    $this->event = Competition::create(['federation_id' => $this->federation->id, 'title' => 'Copa de grupos']);
    $this->trial = $this->event->trials()->create(['name' => 'Relevo', 'participation_kind' => 'team']);
    $this->people = collect([1, 2])->map(function ($i) {
        $athlete = Athlete::factory()->for($this->federation)->create();

        return $this->event->participants()->create(['athlete_id' => $athlete->id, 'name' => 'Atleta '.$i, 'role' => 'Atleta', 'status' => 'called']);
    });
    $this->user = User::factory()->create();
    $this->user->assignRole('Encargado de federación');
    $this->user->federations()->attach($this->federation);
    $this->actingAs($this->user);
    $this->endpoint = route('competitions.trials.worksheet.update', [$this->event, $this->trial]);
    $this->reading = route('competitions.trials.worksheet.index', [$this->event, $this->trial]);
    $this->entries = $this->people->map(function ($p, $index) {
        $entry = $this->trial->entries()->create(['name' => 'Grupo '.($index + 1)]);
        $entry->members()->create(['competition_participant_id' => $p->id, 'name' => $p->name]);

        return $entry;
    });
    $this->payload = ['request_key' => (string) Str::uuid(), 'delete_result_ids' => [], 'rows' => [
        'group_a' => ['entry_id' => $this->entries[0]->id, 'trial_id' => $this->trial->id, 'phase' => 'Final', 'mark' => '85', 'unit' => 's', 'is_final' => true, 'medal' => 'gold'],
        'group_b' => ['entry_id' => $this->entries[1]->id, 'trial_id' => $this->trial->id, 'phase' => 'Final', 'mark' => '86', 'unit' => 's', 'is_final' => true, 'medal' => 'gold'],
    ]];
});

test('trial worksheet captures multiple groups independently and retries atomically', function () {
    $this->patch($this->endpoint, $this->payload)->assertSessionHasNoErrors();
    $this->patch($this->endpoint, $this->payload)->assertSessionHasNoErrors();
    $this->assertDatabaseCount('competition_results', 2);
    expect($this->entries[0]->results()->first()->mark)->toBe('85.0000')->and($this->entries[1]->results()->first()->mark)->toBe('86.0000');
    expect($this->event->changes()->where('action', 'trial-worksheet')->count())->toBe(1);
    $this->getJson($this->reading)->assertOk()->assertJsonCount(2, 'data')->assertJsonPath('data.0.entry.entry_name', 'Grupo 1');
    $this->payload['rows']['group_a']['mark'] = '99';
    $this->patch($this->endpoint, $this->payload)->assertSessionHasErrors('request_key');
});

test('trial worksheet paginates result rows and searches groups without hiding blank inscriptions', function () {
    for ($i = 0; $i < 14; $i++) {
        $this->entries[0]->results()->create(['phase' => 'Fase '.$i, 'is_final' => false]);
    }
    $this->getJson($this->reading)->assertOk()->assertJsonCount(12, 'data')->assertJsonPath('total', 15)->assertJsonCount(2, 'entries');
    $this->getJson($this->reading.'?page=2')->assertOk()->assertJsonCount(3, 'data')->assertJsonPath('data.2.result', null);
    $this->getJson($this->reading.'?q=grupo%202')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.entry.id', $this->entries[1]->id)->assertJsonPath('data.0.result', null);
});

test('several groups may use the same national team even after recording results', function () {
    $this->patch($this->endpoint, $this->payload)->assertSessionHasNoErrors();
    $team = NationalTeam::create(['federation_id' => $this->federation->id, 'name' => 'Selección común', 'kind' => 'selection', 'is_active' => true]);
    foreach (['Grupo A', 'Grupo B', 'Grupo C'] as $i => $name) {
        $this->post(route('competitions.entries.store', $this->event), ['competition_trial_id' => $this->trial->id, 'national_team_id' => $team->id, 'name' => $name, 'participant_ids' => [$this->people[$i % 2]->id]])->assertSessionHasNoErrors();
    }
    expect($this->trial->entries()->count())->toBe(5)->and($this->trial->entries()->where('national_team_id', $team->id)->count())->toBe(3);
    $this->getJson(route('competitions.participation.trials', $this->event))->assertJsonPath('data.0.entries_count', 5)->assertJsonPath('data.0.results_count', 2);
    $this->patch(route('competitions.entries.update', [$this->event, $this->entries[0]]), ['competition_trial_id' => $this->trial->id, 'name' => 'No cambiar', 'participant_ids' => [$this->people[1]->id]])->assertUnprocessable();
});

test('trial worksheet scopes all rows deletions and permissions to its trial and federation', function () {
    $otherTrial = $this->event->trials()->create(['name' => 'Otra prueba', 'participation_kind' => 'team']);
    $other = $otherTrial->entries()->create(['name' => 'Ajeno']);
    $result = $other->results()->create(['phase' => 'Final', 'is_final' => false]);
    $this->patch($this->endpoint, [...$this->payload, 'delete_result_ids' => [$result->id]])->assertSessionHasErrors('delete_result_ids');
    $this->payload['rows']['group_b']['entry_id'] = $other->id;
    $this->patch($this->endpoint, $this->payload)->assertSessionHasErrors('rows.group_b.entry_id');
    $this->payload['rows']['group_b']['entry_id'] = $this->entries[1]->id;
    $this->payload['rows']['group_b']['id'] = $result->id;
    $this->patch($this->endpoint, $this->payload)->assertSessionHasErrors('rows.group_b.id');
    $this->assertDatabaseCount('competition_results', 1);
    $foreign = Competition::create(['federation_id' => Federation::factory()->create()->id, 'title' => 'Ajeno']);
    $this->getJson(route('competitions.trials.worksheet.index', [$foreign, $this->trial]))->assertForbidden();
    $this->getJson(route('competitions.trials.worksheet.index', [$this->event, $otherTrial]))->assertOk();
    $this->user->syncRoles([]);
    $this->user->givePermissionTo('competitions.view');
    $this->getJson($this->reading)->assertOk()->assertJsonPath('data.0.can_delete_result', false);
    $this->patch($this->endpoint, $this->payload)->assertForbidden();
});

test('trial worksheet rolls back a deleted result and preserves manual history when another row fails', function () {
    $this->patch($this->endpoint, $this->payload)->assertSessionHasNoErrors();
    $result = $this->entries[0]->results()->first();
    $history = $this->people[0]->athlete->performances()->create(['federation_id' => $this->federation->id, 'year' => 2026]);
    $payload = ['request_key' => (string) Str::uuid(), 'delete_result_ids' => [$result->id], 'rows' => ['bad' => ['entry_id' => $this->entries[1]->id, 'trial_id' => $this->trial->id, 'phase' => 'Otra fase', 'is_final' => false, 'recognized_participant_id' => $this->people[0]->id]]];
    $this->patch($this->endpoint, $payload)->assertSessionHasErrors('rows.bad.recognized_participant_id');
    expect($result->fresh())->not->toBeNull()->and($history->fresh())->not->toBeNull();
    $payload['rows'] = [];
    $this->user->syncRoles([]);
    $this->user->givePermissionTo(['competitions.view', 'competitions.update']);
    $this->patch($this->endpoint, $payload)->assertSessionHasNoErrors();
    expect($result->fresh())->toBeNull()->and($history->fresh())->not->toBeNull();
    $this->getJson($this->reading)->assertJsonPath('data.0.result', null);
});
