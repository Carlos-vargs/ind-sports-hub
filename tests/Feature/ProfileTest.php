<?php

use App\Models\Federation;
use App\Models\User;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

function profilePayload(User $user, array $overrides = []): array
{
    return array_merge([
        'first_name' => 'María',
        'last_name' => 'López',
        'email' => $user->email,
        'phone' => '+505 8888 9999',
        'department' => 'Managua',
        'address' => 'Distrito I, Managua',
        'federation_ids' => [],
        'role' => $user->getRoleNames()->first(),
    ], $overrides);
}

test('profile page is displayed', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->get('/profile');

    $response
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('canAssignFederations', false)
            ->where('availableFederations', [])
            ->where('assignedFederationIds', []));
});

test('an administrator receives the federation assignment options', function () {
    $permission = Permission::findOrCreate('federations.assign');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $federation = Federation::factory()->create();
    $user->federations()->attach($federation);

    $this->actingAs($user)
        ->get('/profile')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('canAssignFederations', true)
            ->has('availableFederations', 1)
            ->where('availableFederations.0.id', $federation->id)
            ->where('assignedFederationIds', [$federation->id]));
});

test('profile information can be updated', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->patch('/profile', profilePayload($user, [
            'email' => 'maria.lopez@example.com',
            'department' => 'León',
        ]));

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/profile');

    $user->refresh();

    expect($user)
        ->first_name->toBe('María')
        ->last_name->toBe('López')
        ->name->toBe('María López')
        ->email->toBe('maria.lopez@example.com')
        ->phone->toBe('+505 8888 9999')
        ->department->toBe('León')
        ->address->toBe('Distrito I, Managua')
        ->email_verified_at->toBeNull();
});

test('email verification status is unchanged when the email address is unchanged', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->patch('/profile', profilePayload($user));

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/profile');

    $this->assertNotNull($user->refresh()->email_verified_at);
});

test('department must be a valid nicaragua administrative division', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->from('/profile')
        ->patch('/profile', profilePayload($user, [
            'department' => 'Departamento inexistente',
        ]));

    $response
        ->assertSessionHasErrors('department')
        ->assertRedirect('/profile');
});

test('an administrator can change their role', function () {
    $permission = Permission::findOrCreate('roles.manage');
    $adminRole = Role::findOrCreate('ind-admin');
    $viewerRole = Role::findOrCreate('viewer');
    $adminRole->givePermissionTo($permission);

    $user = User::factory()->create();
    $user->assignRole($adminRole);

    $response = $this
        ->actingAs($user)
        ->patch('/profile', profilePayload($user, [
            'role' => $viewerRole->name,
        ]));

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/profile');

    expect($user->fresh()->hasRole('viewer'))->toBeTrue();
});

test('a user without permission cannot change their role', function () {
    $viewerRole = Role::findOrCreate('viewer');
    Role::findOrCreate('ind-admin');

    $user = User::factory()->create();
    $user->assignRole($viewerRole);

    $response = $this
        ->actingAs($user)
        ->patch('/profile', profilePayload($user, [
            'role' => 'ind-admin',
        ]));

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/profile');

    expect($user->fresh())
        ->hasRole('viewer')->toBeTrue()
        ->hasRole('ind-admin')->toBeFalse();
});

test('an administrator can assign multiple federations', function () {
    $permission = Permission::findOrCreate('federations.assign');
    $user = User::factory()->create();
    $user->givePermissionTo($permission);
    $federations = Federation::factory()->count(2)->create();

    $response = $this
        ->actingAs($user)
        ->patch('/profile', profilePayload($user, [
            'federation_ids' => $federations->modelKeys(),
        ]));

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/profile');

    expect($user->fresh()->federations()->pluck('federations.id')->all())
        ->toEqualCanonicalizing($federations->modelKeys());
});

test('a user without permission cannot assign federations', function () {
    $user = User::factory()->create();
    $existingFederation = Federation::factory()->create();
    $requestedFederation = Federation::factory()->create();
    $user->federations()->attach($existingFederation);

    $response = $this
        ->actingAs($user)
        ->patch('/profile', profilePayload($user, [
            'federation_ids' => [$requestedFederation->id],
        ]));

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/profile');

    expect($user->fresh()->federations()->pluck('federations.id')->all())
        ->toBe([$existingFederation->id]);
});

test('notification preferences can be updated', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->put('/profile/notifications', [
            'institutional_updates' => true,
            'record_activity' => false,
            'reports_ready' => true,
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/profile');

    expect($user->refresh()->notification_preferences)->toBe([
        'institutional_updates' => true,
        'record_activity' => false,
        'reports_ready' => true,
    ]);
});

test('notification preferences require boolean values', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->from('/profile')
        ->put('/profile/notifications', [
            'institutional_updates' => 'sometimes',
            'record_activity' => true,
            'reports_ready' => true,
        ]);

    $response
        ->assertSessionHasErrors('institutional_updates')
        ->assertRedirect('/profile');
});

test('user can delete their account', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->delete('/profile', [
            'password' => 'password',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/');

    $this->assertGuest();
    $this->assertNull($user->fresh());
});

test('correct password must be provided to delete account', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->from('/profile')
        ->delete('/profile', [
            'password' => 'wrong-password',
        ]);

    $response
        ->assertSessionHasErrors('password')
        ->assertRedirect('/profile');

    $this->assertNotNull($user->fresh());
});
