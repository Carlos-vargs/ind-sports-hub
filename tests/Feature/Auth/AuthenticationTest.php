<?php

use App\Models\Athlete;
use App\Models\Federation;
use App\Models\FederationActivity;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;

test('login screen can be rendered', function () {
    $response = $this->get('/login');

    $response
        ->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page
            ->component('Auth/Login')
            ->has('canResetPassword'));
});

test('users can authenticate using the login screen', function () {
    $user = User::factory()->create();

    $response = $this->post('/login', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('dashboard', absolute: false));
});

test('users can not authenticate with invalid password', function () {
    $user = User::factory()->create();

    $this->post('/login', [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
});

test('users can logout', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post('/logout');

    $this->assertGuest();
    $response->assertRedirect('/');
});

test('authenticated users receive the persisted dashboard summary', function () {
    $users = User::factory()->count(2)->create();
    $users->first()->givePermissionTo(array_map(
        fn ($name) => Permission::findOrCreate($name),
        ['users.view', 'federations.view', 'federations.access-all', 'athletes.view', 'competitions.view'],
    ));
    $federation = Federation::factory()->create();
    Athlete::factory()->count(3)->for($federation)->create([
        'discipline' => 'Atletismo',
    ]);
    Athlete::factory()->inactive()->for($federation)->create();
    FederationActivity::query()->create([
        'federation_id' => $federation->id,
        'title' => 'Concentración nacional',
        'occurred_at' => now(),
    ]);

    $this->actingAs($users->first())
        ->get('/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('summary.users', 2)
            ->where('summary.federations', 1)
            ->where('summary.activeAthletes', 3)
            ->where('summary.monthlyActivities', 1)
            ->has('disciplineDistribution', 1)
            ->where('disciplineDistribution.0.name', 'Atletismo')
            ->where('disciplineDistribution.0.value', 3)
            ->has('recentAthletes', 4)
            ->has('recentActivities', 1)
            ->where('demo.upcomingEvents', 24));
});
