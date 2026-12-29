<?php

use App\Models\Athlete;
use App\Models\Federation;
use App\Models\FederationActivity;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Permission;

test('an administrator can view federations', function () {
    $permission = Permission::findOrCreate('federations.view');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $federation = Federation::factory()->create();

    $response = $this->actingAs($user)->get('/federations');

    $response
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Federations/Index')
            ->has('federations', 1)
            ->where('federations.0.name', $federation->name)
            ->where('federations.0.acronym', $federation->acronym)
            ->where('federations.0.headquarters', $federation->headquarters)
            ->where('federations.0.description', $federation->description)
            ->has('navigation.federations', 1)
            ->where('navigation.federations.0.id', $federation->id)
            ->where('navigation.federations.0.name', $federation->name)
            ->where('navigation.federations.0.acronym', $federation->acronym));
});

test('a user without permission cannot view federations', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get('/federations')
        ->assertForbidden();
});

test('an administrator can view the create federation form', function () {
    $permission = Permission::findOrCreate('federations.create');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));

    $this->actingAs($user)
        ->get('/federations/create')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('Federations/Create'));
});

test('an administrator can create a federation', function () {
    $permission = Permission::findOrCreate('federations.create');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));

    $response = $this->actingAs($user)->post('/federations', [
        'name' => 'Federación Nicaragüense de Ciclismo',
        'acronym' => 'fnc',
        'headquarters' => 'Managua',
        'description' => 'Organización responsable del desarrollo del ciclismo nacional.',
    ]);

    $federation = Federation::query()->where('acronym', 'FNC')->firstOrFail();

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect("/federations/{$federation->id}");

    expect($federation->name)->toBe('Federación Nicaragüense de Ciclismo')
        ->and($federation->headquarters)->toBe('Managua');
});

test('a user without create permission cannot create federations', function () {
    $permission = Permission::findOrCreate('federations.view');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));

    $this->actingAs($user)
        ->get('/federations/create')
        ->assertForbidden();

    $this->actingAs($user)
        ->post('/federations', [
            'name' => 'Federación no autorizada',
            'acronym' => 'FNA',
            'headquarters' => 'Managua',
            'description' => 'Este registro no debe persistirse.',
        ])
        ->assertForbidden();

    $this->assertDatabaseMissing('federations', ['acronym' => 'FNA']);
});

test('federation creation requires unique basic information', function () {
    $permission = Permission::findOrCreate('federations.create');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    Federation::factory()->create(['acronym' => 'FUT']);

    $this->actingAs($user)
        ->from('/federations/create')
        ->post('/federations', [
            'name' => '',
            'acronym' => 'fut',
            'headquarters' => '',
            'description' => '',
        ])
        ->assertSessionHasErrors([
            'name',
            'acronym',
            'headquarters',
            'description',
        ])
        ->assertRedirect('/federations/create');
});

test('an administrator can view and update a federation', function () {
    $permission = Permission::findOrCreate('federations.update');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $federation = Federation::factory()->create([
        'name' => 'Federación Original',
        'acronym' => 'FOR',
    ]);

    $this->actingAs($user)
        ->get("/federations/{$federation->id}/edit")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Federations/Edit')
            ->where('federation.id', $federation->id)
            ->where('federation.name', 'Federación Original')
            ->where('federation.acronym', 'FOR'));

    $this->actingAs($user)
        ->patch("/federations/{$federation->id}", [
            'name' => 'Federación Actualizada',
            'acronym' => 'for',
            'headquarters' => 'León',
            'description' => 'Información institucional actualizada.',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect("/federations/{$federation->id}");

    expect($federation->refresh())
        ->name->toBe('Federación Actualizada')
        ->acronym->toBe('FOR')
        ->headquarters->toBe('León')
        ->description->toBe('Información institucional actualizada.');
});

test('a user without update permission cannot edit federations', function () {
    $permission = Permission::findOrCreate('federations.view');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $federation = Federation::factory()->create();

    $this->actingAs($user)
        ->get("/federations/{$federation->id}/edit")
        ->assertForbidden();

    $this->actingAs($user)
        ->patch("/federations/{$federation->id}", [
            'name' => 'Cambio no autorizado',
            'acronym' => 'CNA',
            'headquarters' => 'Managua',
            'description' => 'Este cambio no debe persistirse.',
        ])
        ->assertForbidden();

    expect($federation->refresh()->name)->not->toBe('Cambio no autorizado');
});

test('federation updates preserve unique names and acronyms', function () {
    $permission = Permission::findOrCreate('federations.update');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $federation = Federation::factory()->create();
    $existing = Federation::factory()->create([
        'name' => 'Federación Existente',
        'acronym' => 'FEX',
    ]);

    $this->actingAs($user)
        ->from("/federations/{$federation->id}/edit")
        ->patch("/federations/{$federation->id}", [
            'name' => $existing->name,
            'acronym' => strtolower($existing->acronym),
            'headquarters' => 'Managua',
            'description' => 'Datos que no deben persistirse.',
        ])
        ->assertSessionHasErrors(['name', 'acronym'])
        ->assertRedirect("/federations/{$federation->id}/edit");
});

test('an administrator can view a federation profile with active athletes and activities', function () {
    $permission = Permission::findOrCreate('federations.view');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $federation = Federation::factory()->create([
        'social_links' => ['instagram' => 'https://instagram.com/demo'],
    ]);
    Athlete::factory()->count(17)->for($federation)->create();
    Athlete::factory()->inactive()->for($federation)->create();
    FederationActivity::query()->create([
        'federation_id' => $federation->id,
        'title' => 'Actividad demo',
        'occurred_at' => now(),
    ]);

    $this->actingAs($user)
        ->get("/federations/{$federation->id}")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Federations/Show')
            ->where('federation.id', $federation->id)
            ->where('federation.active_athletes_count', 17)
            ->where('federation.activities_count', 1)
            ->where('federation.social_links.instagram', 'https://instagram.com/demo')
            ->has('athletesPage.data', 15)
            ->where('athletesPage.total', 17)
            ->where('athletesPage.next_page_url', fn ($url) => is_string($url)));
});

test('active athletes are paginated without exposing inactive athletes', function () {
    $permission = Permission::findOrCreate('federations.view');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $federation = Federation::factory()->create();
    Athlete::factory()->count(17)->for($federation)->create();
    Athlete::factory()->inactive()->for($federation)->create();

    $this->actingAs($user)
        ->getJson("/federations/{$federation->id}/athletes?page=2")
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('total', 17)
        ->assertJsonPath('next_page_url', null);
});

test('active athletes can be filtered and searched', function () {
    $permission = Permission::findOrCreate('federations.view');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $federation = Federation::factory()->create();

    Athlete::factory()->for($federation)->create([
        'first_name' => 'Andrea',
        'last_name' => 'López',
        'discipline' => 'Natación',
        'category' => 'Élite',
    ]);
    Athlete::factory()->for($federation)->create([
        'first_name' => 'Carlos',
        'last_name' => 'Mena',
        'discipline' => 'Atletismo',
        'category' => 'Mayor',
    ]);
    Athlete::factory()->inactive()->for($federation)->create([
        'first_name' => 'Andrea',
        'last_name' => 'Inactiva',
        'discipline' => 'Natación',
        'category' => 'Élite',
    ]);

    $this->actingAs($user)
        ->getJson("/federations/{$federation->id}/athletes?search=Andrea&discipline=Nataci%C3%B3n&category=%C3%89lite")
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.name', 'Andrea López')
        ->assertJsonPath('total', 1)
        ->assertJsonPath('next_page_url', null);
});

test('an administrator can store federation media on the configured disk', function () {
    Storage::fake('federation-media');
    config()->set('federations.media_disk', 'federation-media');

    $permission = Permission::findOrCreate('federations.update');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $federation = Federation::factory()->create();

    $this->actingAs($user)
        ->patch("/federations/{$federation->id}/media", [
            'logo_image' => UploadedFile::fake()->image('logo.png', 256, 256),
            'cover_image' => UploadedFile::fake()->image('cover.jpg', 1200, 400),
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $federation->refresh();

    Storage::disk('federation-media')->assertExists($federation->logo_path);
    Storage::disk('federation-media')->assertExists($federation->cover_image_path);
});

test('a user without update permission cannot store federation media', function () {
    $user = User::factory()->create();
    $federation = Federation::factory()->create();

    $this->actingAs($user)
        ->patch("/federations/{$federation->id}/media", [
            'logo_image' => UploadedFile::fake()->image('logo.png', 256, 256),
        ])
        ->assertForbidden();
});

test('an administrator can update federation social links', function () {
    $permission = Permission::findOrCreate('federations.update');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $federation = Federation::factory()->create();

    $this->actingAs($user)
        ->patch("/federations/{$federation->id}/profile", [
            'social_links' => [
                'facebook' => 'https://facebook.com/federation-demo',
                'instagram' => '',
                'youtube' => 'https://youtube.com/@federation-demo',
                'website' => 'https://example.com',
            ],
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    expect($federation->refresh()->social_links)->toBe([
        'facebook' => 'https://facebook.com/federation-demo',
        'youtube' => 'https://youtube.com/@federation-demo',
        'website' => 'https://example.com',
    ]);
});

test('federation social links only accept http urls', function () {
    $permission = Permission::findOrCreate('federations.update');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $federation = Federation::factory()->create();

    $this->actingAs($user)
        ->from("/federations/{$federation->id}")
        ->patch("/federations/{$federation->id}/profile", [
            'social_links' => [
                'facebook' => 'javascript:alert(1)',
            ],
        ])
        ->assertSessionHasErrors('social_links.facebook')
        ->assertRedirect("/federations/{$federation->id}");
});
