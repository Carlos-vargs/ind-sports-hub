<?php

use App\Models\Athlete;
use App\Models\Federation;
use App\Models\User;
use Spatie\Permission\Models\Permission;

test('authorized users can open dedicated athlete forms', function () {
    $user = User::factory()->create();
    $user->givePermissionTo([
        Permission::findOrCreate('athletes.create'),
        Permission::findOrCreate('athletes.update'),
    ]);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $federation = Federation::factory()->create();
    $athlete = Athlete::factory()->for($federation)->create();

    $this->actingAs($user)
        ->get("/federations/{$federation->id}/athletes/create")
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('Athletes/Create'));

    $this->actingAs($user)
        ->get("/federations/{$federation->id}/athletes/{$athlete->id}/edit")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Athletes/Edit')
            ->where('athlete.id', $athlete->id));
});

test('an authorized user can create an athlete for a federation', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(Permission::findOrCreate('athletes.create'));
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $federation = Federation::factory()->create();

    $this->actingAs($user)
        ->from("/federations/{$federation->id}")
        ->post("/federations/{$federation->id}/athletes", [
            'first_name' => '  Andrea ',
            'last_name' => ' López  ',
            'discipline' => ' Natación ',
            'category' => ' Élite ',
            'status' => 'active',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect("/federations/{$federation->id}");

    $this->assertDatabaseHas('athletes', [
        'federation_id' => $federation->id,
        'first_name' => 'Andrea',
        'last_name' => 'López',
        'discipline' => $federation->name,
        'category' => 'Élite',
        'status' => 'active',
    ]);
});

test('an authorized user can update an athlete in its federation', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(Permission::findOrCreate('athletes.update'));
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $federation = Federation::factory()->create();
    $athlete = Athlete::factory()->for($federation)->create(['discipline' => 'Natación']);

    $this->actingAs($user)
        ->from("/federations/{$federation->id}")
        ->patch("/federations/{$federation->id}/athletes/{$athlete->id}", [
            'first_name' => 'María',
            'last_name' => 'Gómez',
            'discipline' => 'Atletismo',
            'category' => '',
            'status' => 'inactive',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect("/federations/{$federation->id}");

    expect($athlete->refresh())
        ->first_name->toBe('María')
        ->last_name->toBe('Gómez')
        ->discipline->toBe('Natación')
        ->category->toBeNull()
        ->status->toBe('inactive');
});

test('an athlete cannot be updated through another federation', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(Permission::findOrCreate('athletes.update'));
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $federation = Federation::factory()->create();
    $otherFederation = Federation::factory()->create();
    $athlete = Athlete::factory()->for($otherFederation)->create();

    $this->actingAs($user)
        ->patch("/federations/{$federation->id}/athletes/{$athlete->id}", [
            'first_name' => 'Cambio',
            'last_name' => 'Inválido',
            'discipline' => 'Natación',
            'category' => 'Mayor',
            'status' => 'active',
        ])
        ->assertNotFound();

    expect($athlete->refresh()->first_name)->not->toBe('Cambio');
});

test('athlete writes require their corresponding permissions', function () {
    $user = User::factory()->create();
    $federation = Federation::factory()->create();
    $athlete = Athlete::factory()->for($federation)->create();
    $payload = [
        'first_name' => 'Sin',
        'last_name' => 'Permiso',
        'discipline' => 'Natación',
        'category' => 'Mayor',
        'status' => 'active',
    ];

    $this->actingAs($user)
        ->post("/federations/{$federation->id}/athletes", $payload)
        ->assertForbidden();

    $this->actingAs($user)
        ->patch("/federations/{$federation->id}/athletes/{$athlete->id}", $payload)
        ->assertForbidden();
});

test('athlete names and status are required while discipline is derived', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(Permission::findOrCreate('athletes.create'));
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $federation = Federation::factory()->create();

    $this->actingAs($user)
        ->from("/federations/{$federation->id}")
        ->post("/federations/{$federation->id}/athletes", [
            'first_name' => '',
            'last_name' => '',
            'discipline' => '',
            'category' => '',
            'status' => 'pending',
        ])
        ->assertSessionHasErrors([
            'first_name',
            'last_name',
            'status',
        ])
        ->assertRedirect("/federations/{$federation->id}");
});
