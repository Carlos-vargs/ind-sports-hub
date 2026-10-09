<?php

use App\Models\Athlete;
use App\Models\AthletePerformance;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\FederationPerson;
use App\Models\NationalTeam;
use App\Models\SportsCategory;
use App\Models\SportsModality;
use App\Models\User;
use App\Services\CompetitionRecords;
use App\Services\FederationAnnualReport;
use Database\Seeders\UseCaseRoleSeeder;
use Illuminate\Support\Carbon;

beforeEach(function () {
    $this->seed(UseCaseRoleSeeder::class);
});

function eventUser(string $role, ?Federation $federation = null): User
{
    $user = User::factory()->create();
    $user->assignRole($role);
    if ($federation) {
        $user->federations()->attach($federation);
    }

    return $user;
}

function eventFixture(string $kind = 'individual'): array
{
    $federation = Federation::factory()->create();
    $event = Competition::create(['federation_id' => $federation->id, 'title' => 'Evento ficticio', 'scheduled_on' => '2026-06-28']);
    $athletes = Athlete::factory()->count(2)->for($federation)->create();
    $participants = $athletes->map(fn ($a) => $event->participants()->create(['athlete_id' => $a->id, 'name' => $a->first_name.' '.$a->last_name, 'role' => 'Atleta', 'status' => 'participated']));
    $trial = $event->trials()->create(['name' => 'Prueba ficticia', 'participation_kind' => $kind]);
    $entry = $trial->entries()->create(['name' => 'Participación ficticia']);
    foreach ($participants->take($kind === 'team' ? 2 : 1) as $participant) {
        $entry->members()->create(['competition_participant_id' => $participant->id, 'name' => $participant->name]);
    }

    return [$federation, $event, $athletes, $participants, $trial, $entry];
}

test('individuals record several phases attempts and trials without duplicating awards', function () {
    [$federation, $event, $athletes, $participants, $trial, $entry] = eventFixture();
    $this->actingAs(eventUser('Moderador de federación', $federation));
    $base = ['competition_entry_id' => $entry->id, 'is_final' => false];
    $this->post(route('competitions.results.store', $event), [...$base, 'phase' => 'Semifinal', 'score' => '3', 'opponent_score' => '1', 'opponent' => 'Rival ficticio', 'outcome' => 'win'])->assertSessionHasNoErrors();
    $this->post(route('competitions.results.store', $event), [...$base, 'phase' => 'Final', 'attempt' => 1, 'mark' => '120.2500', 'unit' => 'kg', 'medal' => 'gold'])->assertSessionHasErrors('medal');
    $this->post(route('competitions.results.store', $event), [...$base, 'phase' => 'Final', 'attempt' => 1, 'mark' => '120.2500', 'unit' => 'kg', 'is_final' => true, 'medal' => 'gold', 'position' => 1])->assertSessionHasNoErrors();
    $this->post(route('competitions.results.store', $event), [...$base, 'phase' => 'Final repetida', 'is_final' => true, 'medal' => 'silver'])->assertSessionHasErrors('medal');
    $this->post(route('competitions.entries.store', $event), ['competition_trial_id' => $trial->id, 'name' => 'Inscripción duplicada', 'participant_ids' => [$participants[0]->id]])->assertSessionHasErrors('participant_ids');
    $this->post(route('competitions.results.store', $event), [...$base, 'phase' => 'Premio duplicado', 'recognized_participant_id' => $participants[0]->id, 'is_final' => true, 'medal' => 'gold'])->assertSessionHasErrors('recognized_participant_id');
    $trial2 = $event->trials()->create(['name' => 'Otra modalidad', 'participation_kind' => 'individual']);
    $this->post(route('competitions.entries.store', $event), ['competition_trial_id' => $trial2->id, 'name' => 'Otra participación', 'participant_ids' => [$participants[0]->id]])->assertSessionHasNoErrors();
    expect($entry->results()->count())->toBe(2)->and(AthletePerformance::count())->toBe(0);
    $report = app(FederationAnnualReport::class)->build($federation, 2026);
    expect($report['medals']['gold_medals'])->toBe(1)->and($report['event_results'])->toHaveCount(2);
    $this->get(route('federations.athletes.show', [$federation, $athletes[0]]))->assertInertia(fn ($page) => $page->has('eventResults', 2));
});

test('team roster survives selection changes and collective awards reach all members once', function () {
    [$federation, $event, $athletes, $participants, $trial, $entry] = eventFixture('team');
    $team = NationalTeam::create(['federation_id' => $federation->id, 'name' => 'Selección ficticia', 'kind' => 'selection', 'is_active' => true]);
    $membership = $team->memberships()->create(['athlete_id' => $athletes[0]->id, 'joined_on' => '2026-01-01']);
    $entry->update(['national_team_id' => $team->id]);
    $this->actingAs(eventUser('Encargado de federación', $federation));
    $this->post(route('competitions.results.store', $event), ['competition_entry_id' => $entry->id, 'phase' => 'Final', 'is_final' => true, 'medal' => 'gold', 'position' => 1])->assertSessionHasNoErrors();
    $this->patch(route('federations.teams.memberships.update', [$federation, $team, $membership]), ['athlete_id' => $athletes[0]->id, 'joined_on' => '2026-01-01', 'left_on' => '2026-07-01'])->assertSessionHasNoErrors();
    expect($entry->members()->count())->toBe(2);
    foreach ($athletes as $athlete) {
        expect(app(CompetitionRecords::class)->resultsFor($athlete))->toHaveCount(1);
    }
    expect(app(FederationAnnualReport::class)->build($federation, 2026)['medals']['gold_medals'])->toBe(1);
    $this->post(route('competitions.results.store', $event), ['competition_entry_id' => $entry->id, 'recognized_participant_id' => $participants[0]->id, 'phase' => 'Mejor jugador', 'is_final' => true, 'notes' => 'Reconocimiento individual ficticio'])->assertSessionHasNoErrors();
    expect(app(CompetitionRecords::class)->resultsFor($athletes[0]))->toHaveCount(2)
        ->and(app(CompetitionRecords::class)->resultsFor($athletes[1]))->toHaveCount(1);
    $this->patch(route('competitions.entries.update', [$event, $entry]), ['competition_trial_id' => $trial->id, 'name' => 'Nómina nueva', 'participant_ids' => [$participants[1]->id]])->assertStatus(422);
});

test('event staff do not need a user account and names are retained in the call', function () {
    [$federation, $event] = eventFixture();
    $this->actingAs(eventUser('Moderador de federación', $federation));
    $this->post(route('competitions.people.store', $event), ['name' => 'Técnico ficticio', 'affiliation' => 'IND', 'role' => 'Entrenador'])->assertSessionHasNoErrors();
    $person = FederationPerson::firstOrFail();
    expect($person->user_id)->toBeNull();
    $this->post(route('competitions.participants.store', $event), ['person_id' => $person->id, 'role' => 'Entrenador de delegación', 'status' => 'called'])->assertSessionHasNoErrors();
    $this->post(route('competitions.participants.store', $event), ['person_id' => $person->id, 'role' => 'Entrenador', 'status' => 'called'])->assertSessionHasErrors('person_id');
    $person->update(['name' => 'Nombre cambiado']);
    expect($event->participants()->where('person_id', $person->id)->first()->name)->toBe('Técnico ficticio');
});

test('all nested event records reject foreign federations and owners', function () {
    [$federation, $event, $athletes, $participants, $trial, $entry] = eventFixture('team');
    [$other, $foreignEvent, $foreignAthletes, $foreignParticipants, $foreignTrial, $foreignEntry] = eventFixture();
    $this->actingAs(eventUser('Encargado de federación', $federation));
    $this->get(route('competitions.show', $foreignEvent))->assertForbidden();
    $this->post(route('competitions.participants.store', $event), ['athlete_id' => $foreignAthletes[0]->id, 'role' => 'Atleta', 'status' => 'called'])->assertSessionHasErrors('athlete_id');
    $this->post(route('competitions.entries.store', $event), ['competition_trial_id' => $trial->id, 'name' => 'Equipo', 'participant_ids' => [$foreignParticipants[0]->id]])->assertSessionHasErrors('participant_ids.0');
    $this->post(route('competitions.results.store', $event), ['competition_entry_id' => $foreignEntry->id, 'phase' => 'Final', 'is_final' => true])->assertSessionHasErrors('competition_entry_id');
    $this->post(route('competitions.results.store', $event), ['competition_entry_id' => $entry->id, 'phase' => 'Reconocimiento', 'is_final' => true, 'recognized_participant_id' => $foreignParticipants[0]->id])->assertSessionHasErrors('recognized_participant_id');
    $this->patch(route('competitions.trials.update', [$event, $foreignTrial]), ['name' => 'Ataque', 'participation_kind' => 'individual'])->assertNotFound();
    $category = SportsCategory::create(['federation_id' => $other->id, 'name' => 'Ajena', 'discipline' => 'Prueba', 'category_key' => 'foreign']);
    $modality = SportsModality::create(['federation_id' => $other->id, 'name' => 'Ajena']);
    $this->post(route('competitions.trials.store', $event), ['name' => 'Prueba', 'category_id' => $category->id, 'modality_id' => $modality->id, 'participation_kind' => 'individual'])->assertSessionHasErrors(['category_id', 'modality_id']);
    expect($entry->results()->count())->toBe(0);
});

test('financial permissions protect concepts legacy fields and calendar payloads', function () {
    [$federation, $event] = eventFixture();
    $event->update(['executed_amount' => '100.00', 'referee_payment' => '20.00']);
    $this->actingAs(eventUser('Moderador de federación', $federation));
    $data = ['concept' => 'Transporte', 'amount' => '10.50', 'currency' => 'NIO', 'kind' => 'executed'];
    $this->post(route('competitions.expenses.store', $event), $data)->assertForbidden();
    $this->patch(route('competitions.update', $event), ['federation_id' => $federation->id, 'title' => $event->title, 'scheduled_on' => '2026-06-28', 'executed_amount' => '300.00'])->assertSessionHasErrors('executed_amount');
    $this->patch(route('competitions.update', $event), ['federation_id' => $federation->id, 'title' => 'Nuevo título', 'scheduled_on' => '2026-06-28'])->assertSessionHasNoErrors();
    expect($event->refresh()->executed_amount)->toBe('100.00');
    $this->get(route('competitions.show', $event))->assertInertia(fn ($page) => $page->missing('competition.executed_amount')->missing('competition.referee_payment')->where('canViewExpenses', false));
    $this->get(route('competitions.index', ['year' => 2026]))->assertInertia(fn ($page) => $page->missing('competitions.data.0.executed_amount'));
    $this->actingAs(eventUser('Encargado de federación', $federation))->post(route('competitions.expenses.store', $event), $data)->assertSessionHasNoErrors();
    $this->actingAs(eventUser('Responsable financiero IND'))->patch(route('competitions.expenses.update', [$event, $event->expenses()->first()]), [...$data, 'amount' => '20.75', 'reason' => 'Corrección ficticia de importe'])->assertSessionHasNoErrors();
    $this->actingAs(eventUser('Planificación IND'))->post(route('competitions.expenses.store', $event), $data)->assertForbidden();
    $this->get(route('competitions.show', $event))->assertInertia(fn ($page) => $page->where('canViewExpenses', true)->where('canManageExpenses', false)->where('expenseTotals.executed_NIO', '20.75'));
    expect($event->expenses()->count())->toBe(1);
});

test('explicit reconciliation excludes old medal totals and validates the athlete and period', function () {
    [$federation, $event, $athletes, $participants, $trial, $entry] = eventFixture('team');
    $result = $entry->results()->create(['phase' => 'Final', 'is_final' => true, 'medal' => 'silver']);
    $old = AthletePerformance::create(['athlete_id' => $athletes[0]->id, 'federation_id' => $federation->id, 'year' => 2026, 'achievements' => 'Plata ficticia', 'silver_medals' => 1]);
    $this->actingAs(eventUser('Encargado de federación', $federation));
    expect(app(FederationAnnualReport::class)->build($federation, 2026)['medals']['silver_medals'])->toBe(2);
    $this->post(route('competitions.results.reconcile', [$event, $result]), ['performance_id' => $old->id])->assertSessionHasNoErrors();
    expect(app(FederationAnnualReport::class)->build($federation, 2026)['medals']['silver_medals'])->toBe(1)
        ->and($old->refresh()->achievements)->toBe('Plata ficticia');
    $old->update(['year' => 2025, 'competition_result_id' => null]);
    $this->post(route('competitions.results.reconcile', [$event, $result]), ['performance_id' => $old->id])->assertStatus(422);
});

test('calendar includes overlapping intervals and separately paginates unknown dates', function () {
    [$federation, $event] = eventFixture();
    $event->update(['scheduled_on' => '2026-04-27', 'ends_on' => '2026-05-01']);
    $unknown = Competition::create(['federation_id' => $federation->id, 'title' => 'Fecha pendiente', 'calendar_year' => 2026, 'date_precision' => 'unknown']);
    $this->actingAs(eventUser('Encargado de federación', $federation))->get(route('competitions.index', ['year' => 2026, 'month' => 5]))->assertInertia(fn ($page) => $page->has('competitions.data', 1)->has('pending.data', 1)->where('pending.data.0.id', $unknown->id));
    $this->patch(route('competitions.update', $event), ['federation_id' => $federation->id, 'title' => $event->title, 'scheduled_on' => '2026-06-01', 'ends_on' => '2026-06-02', 'status' => 'suspended'])->assertSessionHasErrors('change_reason');
    $this->patch(route('competitions.update', $event), ['federation_id' => $federation->id, 'title' => $event->title, 'scheduled_on' => '2026-06-01', 'ends_on' => '2026-06-02', 'status' => 'suspended', 'change_reason' => 'Motivo ficticio'])->assertSessionHasNoErrors();
    expect($event->changes()->first()->reason)->toBe('Motivo ficticio');
});

test('birth dates determine age without altering source identity', function () {
    [$federation, $event, $athletes] = eventFixture();
    $athlete = $athletes[0];
    $athlete->update(['birth_date' => '2005-12-22', 'age' => 21, 'sex' => 'female', 'identity_number' => 'codigo-ficticio']);
    $this->travelTo(Carbon::parse('2026-10-06'));
    expect($athlete->refresh()->age)->toBe(20)->and($athlete->identity_number)->toBe('codigo-ficticio');
    $this->travelBack();
});

test('membership with unknown admission date can be closed without fabricating it', function () {
    [$federation, $event, $athletes] = eventFixture();
    $team = NationalTeam::create(['federation_id' => $federation->id, 'name' => 'Preselección ficticia', 'kind' => 'preselection', 'is_active' => true]);
    $membership = $team->memberships()->create(['athlete_id' => $athletes[0]->id]);
    $this->actingAs(eventUser('Encargado de federación', $federation));
    $this->patch(route('federations.teams.memberships.update', [$federation, $team, $membership]), ['athlete_id' => $athletes[0]->id, 'joined_on' => null, 'left_on' => '2026-07-01'])->assertSessionHasNoErrors();
    expect($membership->fresh()->joined_on)->toBeNull()->and($membership->fresh()->left_on->format('Y-m-d'))->toBe('2026-07-01');
});

test('activity categories use the federation catalog and blank organizer defaults to its acronym', function () {
    [$federation, $event] = eventFixture();
    $category = SportsCategory::create(['federation_id' => $federation->id, 'name' => 'Senior -67 kg', 'discipline' => 'Karate', 'category_key' => 'senior-ficticio']);
    $foreign = SportsCategory::create(['federation_id' => Federation::factory()->create()->id, 'name' => 'Ajena', 'discipline' => 'Karate', 'category_key' => 'ajena-ficticia']);
    $this->actingAs(eventUser('Encargado de federación', $federation));
    $base = ['federation_id' => $federation->id, 'title' => $event->title, 'scheduled_on' => $event->scheduled_on->format('Y-m-d'), 'ends_on' => $event->ends_on->format('Y-m-d'), 'organizer' => '', 'sync_categories' => true];
    $this->patch(route('competitions.update', $event), [...$base, 'category_ids' => [$foreign->id]])->assertSessionHasErrors('category_ids.0');
    $this->patch(route('competitions.update', $event), [...$base, 'category_ids' => [$category->id]])->assertSessionHasNoErrors();
    expect($event->fresh()->organizer)->toBe($federation->acronym)->and($event->categories()->pluck('sports_categories.id')->all())->toBe([$category->id]);
    $this->patch(route('competitions.update', $event), [...$base, 'organizer' => 'Organizador invitado'])->assertSessionHasNoErrors();
    expect($event->fresh()->organizer)->toBe('Organizador invitado')->and($event->categories()->count())->toBe(0);
    $this->get(route('competitions.edit', $event))->assertInertia(fn ($page) => $page->has('categoryOptions', 1));
    $event->update(['organizer' => null]);
    expect($event->fresh()->organizer)->toBe($federation->acronym);
});
