<?php

use App\Models\Athlete;
use App\Models\Competition;
use App\Models\CompetitionEntry;
use App\Models\Federation;
use App\Models\User;
use Database\Seeders\UseCaseRoleSeeder;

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
    $this->endpoint = route('competitions.participants.trials.update', [$this->event, $this->participant]);
});

test('trial deltas are idempotent and preserve concurrent assignments and the call', function () {
    $data = ['add_trial_ids' => [$this->trials[0]->id, $this->trials[1]->id], 'remove_trial_ids' => []];
    $this->patch($this->endpoint, $data)->assertSessionHasNoErrors();
    $this->patch($this->endpoint, $data)->assertSessionHasNoErrors();
    expect(CompetitionEntry::count())->toBe(2);
    $this->patch($this->endpoint, ['add_trial_ids' => [$this->trials[2]->id], 'remove_trial_ids' => []])->assertSessionHasNoErrors();
    $delta = ['add_trial_ids' => [], 'remove_trial_ids' => [$this->trials[0]->id]];
    $this->patch($this->endpoint, $delta)->assertSessionHasNoErrors();
    $this->patch($this->endpoint, $delta)->assertSessionHasNoErrors();
    expect(CompetitionEntry::pluck('competition_trial_id')->sort()->values()->all())->toBe([$this->trials[1]->id, $this->trials[2]->id])
        ->and($this->participant->fresh()->status)->toBe('called');
    $this->assertDatabaseCount('competition_entry_members', 2);
    expect($this->event->changes()->where('action', 'participant-trials')->count())->toBe(5);
    $this->getJson(route('competitions.participation.participants', $this->event))
        ->assertOk()->assertJsonCount(2, 'data.0.entries')->assertJsonPath('data.0.entries.0.has_results', false);
});

test('results registered after selection prevent the entire delta and remain visible', function () {
    $this->patch($this->endpoint, ['add_trial_ids' => [$this->trials[0]->id], 'remove_trial_ids' => []])->assertSessionHasNoErrors();
    $entry = CompetitionEntry::firstOrFail();
    $entry->results()->create(['phase' => 'Intento', 'is_final' => false, 'mark' => 80]);
    $this->patch($this->endpoint, ['add_trial_ids' => [$this->trials[1]->id], 'remove_trial_ids' => [$this->trials[0]->id]])->assertSessionHasErrors('remove_trial_ids');
    expect(CompetitionEntry::count())->toBe(1)->and($entry->results()->count())->toBe(1);
    $this->getJson(route('competitions.participation.participants', $this->event))->assertJsonPath('data.0.entries.0.has_results', true);
});

test('trial deltas reject foreign trials teams ambiguous lists and retired additions', function () {
    $team = $this->event->trials()->create(['name' => 'Equipo', 'participation_kind' => 'team']);
    $other = Competition::create(['federation_id' => $this->federation->id, 'title' => 'Otra copa']);
    $foreignTrial = $other->trials()->create(['name' => 'Otra prueba', 'participation_kind' => 'individual']);
    foreach ([$team->id, $foreignTrial->id] as $id) {
        $this->patch($this->endpoint, ['add_trial_ids' => [$id], 'remove_trial_ids' => []])->assertSessionHasErrors('add_trial_ids.0');
    }
    $this->patch($this->endpoint, ['add_trial_ids' => [$this->trials[0]->id], 'remove_trial_ids' => [$this->trials[0]->id]])->assertSessionHasErrors('add_trial_ids');
    $this->patch($this->endpoint, ['add_trial_ids' => [$this->trials[0]->id, $this->trials[0]->id], 'remove_trial_ids' => []])->assertSessionHasErrors('add_trial_ids.0');
    $this->participant->update(['status' => 'withdrawn']);
    $this->patch($this->endpoint, ['add_trial_ids' => [$this->trials[0]->id], 'remove_trial_ids' => []])->assertSessionHasErrors('add_trial_ids');
    $person = $this->event->participants()->create(['name' => 'Acompañante', 'role' => 'Entrenador', 'status' => 'called']);
    $this->patch(route('competitions.participants.trials.update', [$this->event, $person]), ['add_trial_ids' => [], 'remove_trial_ids' => []])->assertNotFound();
    expect(CompetitionEntry::count())->toBe(0);
});

test('participant ownership federation access and permissions protect trial changes', function () {
    $other = Competition::create(['federation_id' => $this->federation->id, 'title' => 'Otra copa']);
    $data = ['add_trial_ids' => [], 'remove_trial_ids' => []];
    $this->patch(route('competitions.participants.trials.update', [$other, $this->participant]), $data)->assertNotFound();
    $this->user->federations()->detach();
    $this->patch($this->endpoint, $data)->assertForbidden();
    $this->user->federations()->attach($this->federation);
    $this->user->syncRoles([]);
    $this->patch($this->endpoint, $data)->assertForbidden();
});

test('removing the last individual trial preserves the call and team entries', function () {
    $this->patch($this->endpoint, ['add_trial_ids' => [$this->trials[0]->id], 'remove_trial_ids' => []])->assertSessionHasNoErrors();
    $teamTrial = $this->event->trials()->create(['name' => 'Equipo', 'participation_kind' => 'team']);
    $entry = $teamTrial->entries()->create(['name' => 'Equipo ficticio']);
    $entry->members()->create(['competition_participant_id' => $this->participant->id, 'name' => $this->participant->name]);
    $entry->results()->create(['phase' => 'Final', 'is_final' => true, 'position' => 1]);
    $this->participant->update(['status' => 'withdrawn']);
    $this->patch($this->endpoint, ['add_trial_ids' => [], 'remove_trial_ids' => [$this->trials[0]->id]])->assertSessionHasNoErrors();
    expect(CompetitionEntry::count())->toBe(1)->and($this->participant->fresh()->status)->toBe('withdrawn')
        ->and($entry->members()->count())->toBe(1)->and($entry->results()->count())->toBe(1);
    $this->getJson(route('competitions.participation.participants', $this->event))->assertJsonPath('data.0.entries.0.participation_kind', 'team');
});

test('convocation includes athlete discipline and preserves people without athlete data', function () {
    $this->participant->athlete->update(['discipline' => 'Halterofilia']);
    $this->event->participants()->create(['name' => 'Personal ficticio', 'role' => 'Entrenador', 'status' => 'called']);
    $this->getJson(route('competitions.participation.participants', $this->event))
        ->assertOk()
        ->assertJsonPath('data.0.discipline', 'Halterofilia')
        ->assertJsonPath('data.1.discipline', null)
        ->assertJsonPath('data.1.category', null);
});
