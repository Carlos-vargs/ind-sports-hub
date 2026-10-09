<?php

use App\Models\Athlete;
use App\Models\Federation;
use App\Models\NationalTeam;
use App\Models\NationalTeamMembership;
use App\Models\User;
use Database\Seeders\UseCaseRoleSeeder;

beforeEach(function () {
    $this->seed(UseCaseRoleSeeder::class);
    $this->federation = Federation::factory()->create();
    $this->team = NationalTeam::create(['federation_id' => $this->federation->id, 'name' => 'Grupo ficticio', 'kind' => 'selection', 'is_active' => true]);
    $this->athletes = Athlete::factory()->count(3)->for($this->federation)->create();
    $this->user = User::factory()->create();
    $this->user->assignRole('Encargado de federación');
    $this->user->federations()->attach($this->federation);
    $this->actingAs($this->user);
    $this->url = route('federations.teams.memberships.bulk', [$this->federation, $this->team]);
});

test('batch adds several athletes once preserving existing memberships and historical closures', function () {
    $old = $this->team->memberships()->create(['athlete_id' => $this->athletes[0]->id, 'notes' => 'Conservar', 'joined_on' => '2025-01-01']);
    $this->team->memberships()->create(['athlete_id' => $this->athletes[1]->id, 'left_on' => '2025-01-01']);
    $data = ['athlete_ids' => $this->athletes->pluck('id')->all(), 'notes' => 'Convocatoria ficticia'];
    $this->post($this->url, $data)->assertSessionHasNoErrors()->assertSessionHas('membership_summary', ['created' => 2, 'omitted' => 1]);
    $this->post($this->url, $data)->assertSessionHasNoErrors()->assertSessionHas('membership_summary', ['created' => 0, 'omitted' => 3]);
    expect($this->team->memberships()->count())->toBe(4)->and($old->fresh()->notes)->toBe('Conservar')->and($old->fresh()->joined_on->format('Y-m-d'))->toBe('2025-01-01');
});

test('batch rejects duplicates foreign athletes invalid dates and oversized selections atomically', function () {
    $foreign = Athlete::factory()->create();
    foreach ([['athlete_ids' => [$this->athletes[0]->id, $foreign->id]], ['athlete_ids' => [$this->athletes[0]->id, $this->athletes[0]->id]], ['athlete_ids' => array_fill(0, 101, $this->athletes[0]->id)], ['athlete_ids' => [], 'joined_on' => 'not-a-date']] as $data) {
        $this->post($this->url, $data)->assertSessionHasErrors();
        expect($this->team->memberships()->count())->toBe(0);
    }
    $other = NationalTeam::create(['federation_id' => $foreign->federation_id, 'name' => 'Ajeno', 'kind' => 'selection', 'is_active' => true]);
    $this->post(route('federations.teams.memberships.bulk', [$this->federation, $other]), ['athlete_ids' => [$this->athletes[0]->id]])->assertNotFound();
    $this->user->syncRoles([]);
    $this->user->givePermissionTo('federations.view');
    $this->post($this->url, ['athlete_ids' => [$this->athletes[0]->id]])->assertForbidden();
});

test('a failing insertion rolls back all batch memberships', function () {
    NationalTeamMembership::creating(function ($membership) {
        if ($membership->athlete_id === $this->athletes[1]->id) {
            throw new RuntimeException('Fallo ficticio');
        }
    });
    $this->withoutExceptionHandling();
    try {
        expect(fn () => $this->post($this->url, ['athlete_ids' => $this->athletes->pluck('id')->all()]))->toThrow(RuntimeException::class, 'Fallo ficticio');
        expect($this->team->memberships()->count())->toBe(0);
    } finally {
        NationalTeamMembership::flushEventListeners();
    }
});
