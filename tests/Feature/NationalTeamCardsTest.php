<?php

use App\Models\Athlete;
use App\Models\Federation;
use App\Models\NationalTeam;
use App\Models\SportsCategory;
use App\Models\User;
use Database\Seeders\UseCaseRoleSeeder;

beforeEach(function () {
    $this->seed(UseCaseRoleSeeder::class);
    $this->federation = Federation::factory()->create();
    $this->team = NationalTeam::create(['federation_id' => $this->federation->id, 'name' => 'Preselección ficticia', 'kind' => 'preselection', 'is_active' => true]);
    $this->user = User::factory()->create();
    $this->user->assignRole('Encargado de federación');
    $this->user->federations()->attach($this->federation);
    $this->actingAs($this->user);
});

test('membership dates are date strings rather than serialized instants', function () {
    $athlete = Athlete::factory()->for($this->federation)->create();
    $this->team->memberships()->create(['athlete_id' => $athlete->id, 'joined_on' => '2024-02-29', 'left_on' => null]);
    $this->getJson(route('federations.teams.memberships.index', [$this->federation, $this->team]))
        ->assertOk()->assertJsonPath('data.0.joined_on', '2024-02-29')->assertJsonPath('data.0.left_on', null);
});

test('national groups summarize rosters and paginate safe searchable athlete cards', function () {
    $category = SportsCategory::create(['federation_id' => $this->federation->id, 'name' => '60 kg', 'discipline' => 'Pesas', 'category_key' => 'fictional-60']);
    $athletes = Athlete::factory()->count(200)->for($this->federation)->create();
    $athletes[0]->update(['first_name' => 'Visible', 'last_name' => 'Ficticio', 'category_id' => $category->id]);
    foreach ($athletes->take(15) as $i => $athlete) {
        $this->team->memberships()->create(['athlete_id' => $athlete->id, 'left_on' => $i === 0 ? '2026-09-30' : null]);
    }
    $this->get(route('federations.teams.index', $this->federation))->assertRedirect(route('federations.show', [$this->federation, 'tab' => 'teams']));
    $this->get(route('federations.show', [$this->federation, 'tab' => 'teams']))->assertInertia(fn ($page) => $page->missing('athletes')->missing('teamPanel.teams.0.memberships')->where('teamPanel.teams.0.memberships_count', 15)->where('teamPanel.teams.0.open_memberships_count', 14));
    $this->getJson(route('federations.teams.memberships.index', [$this->federation, $this->team]))->assertOk()->assertJsonCount(12, 'data')->assertJsonPath('total', 15)->assertJsonMissingPath('data.0.athlete.identity_number')->assertJsonMissingPath('data.0.athlete.birth_date');
    $this->getJson(route('federations.teams.memberships.index', [$this->federation, $this->team, 'status' => 'closed', 'q' => 'visible ficticio']))->assertOk()->assertJsonPath('total', 1)->assertJsonPath('data.0.athlete.category', '60 kg');
    $this->getJson(route('federations.teams.candidates', [$this->federation, $this->team]))->assertOk()->assertJsonCount(12, 'data')->assertJsonPath('total', 200)->assertJsonMissingPath('data.0.identity_number')->assertJsonMissingPath('data.0.birth_date');
    $this->getJson(route('federations.teams.candidates', [$this->federation, $this->team, 'category_id' => $category->id, 'q' => 'VISIBLE']))->assertOk()->assertJsonPath('total', 1)->assertJsonPath('data.0.active_membership_id', null)->assertJsonPath('data.0.category', '60 kg');
    $this->getJson(route('federations.teams.candidates', [$this->federation, $this->team, 'page' => 2]))->assertJsonCount(12, 'data')->assertJsonPath('current_page', 2);
});

test('group card queries reject foreign teams federations and unauthorized editing', function () {
    $other = Federation::factory()->create();
    $team = NationalTeam::create(['federation_id' => $other->id, 'name' => 'Grupo ajeno', 'kind' => 'selection', 'is_active' => true]);
    foreach (['federations.teams.candidates', 'federations.teams.memberships.index'] as $route) {
        $this->getJson(route($route, [$this->federation, $team]))->assertNotFound();
        $this->getJson(route($route, [$other, $team]))->assertForbidden();
    }
    $this->user->syncRoles([]);
    $this->user->givePermissionTo('federations.view');
    $this->getJson(route('federations.teams.memberships.index', [$this->federation, $this->team]))->assertOk();
    $this->getJson(route('federations.teams.candidates', [$this->federation, $this->team]))->assertForbidden();
});
