<?php

use App\Models\Federation;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

test('an authorized user can list managed users', function () {
    $administrator = User::factory()->create();
    $administrator->givePermissionTo(Permission::findOrCreate('users.view'));
    $managedUser = User::factory()->create();
    $role = Role::findOrCreate('Administrador');
    $managedUser->assignRole($role);

    $this->actingAs($administrator)
        ->get('/admin/users')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Users/Index')
            ->has('users.data', 2));
});

test('an authorized user can create a user with access relationships', function () {
    $administrator = User::factory()->create();
    $administrator->givePermissionTo(Permission::findOrCreate('users.create'));
    $role = Role::findOrCreate('Administrador');
    $directPermission = Permission::findOrCreate('reports.view');
    $federation = Federation::factory()->create();

    $response = $this->actingAs($administrator)->post('/admin/users', [
        'first_name' => 'Ana',
        'last_name' => 'Pérez',
        'email' => 'ana@example.test',
        'phone' => '+505 8888 1111',
        'department' => 'Managua',
        'address' => 'Managua',
        'password' => 'password-seguro',
        'password_confirmation' => 'password-seguro',
        'role_ids' => [$role->id],
        'permission_ids' => [$directPermission->id],
        'federation_ids' => [$federation->id],
    ]);

    $user = User::query()->where('email', 'ana@example.test')->firstOrFail();

    $response->assertSessionHasNoErrors()->assertRedirect("/admin/users/{$user->id}/edit");
    expect($user->name)->toBe('Ana Pérez')
        ->and(Hash::check('password-seguro', $user->password))->toBeTrue()
        ->and($user->hasRole('Administrador'))->toBeTrue()
        ->and($user->hasDirectPermission('reports.view'))->toBeTrue()
        ->and($user->federations()->whereKey($federation)->exists())->toBeTrue();
});

test('an authorized user can update roles permissions and federations', function () {
    $administrator = User::factory()->create();
    $administrator->givePermissionTo(Permission::findOrCreate('users.update'));
    $user = User::factory()->create();
    $role = Role::findOrCreate('Coordinador');
    $permission = Permission::findOrCreate('athletes.view');
    $federation = Federation::factory()->create();

    $this->actingAs($administrator)
        ->put("/admin/users/{$user->id}", [
            'first_name' => 'Carlos',
            'last_name' => 'Mena',
            'email' => $user->email,
            'phone' => '',
            'department' => 'León',
            'address' => '',
            'password' => '',
            'password_confirmation' => '',
            'role_ids' => [$role->id],
            'permission_ids' => [$permission->id],
            'federation_ids' => [$federation->id],
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    expect($user->refresh()->name)->toBe('Carlos Mena')
        ->and($user->hasRole('Coordinador'))->toBeTrue()
        ->and($user->hasDirectPermission('athletes.view'))->toBeTrue()
        ->and($user->federations()->whereKey($federation)->exists())->toBeTrue();
});

test('user administration routes enforce permissions', function () {
    $user = User::factory()->create();
    $managedUser = User::factory()->create();

    $this->actingAs($user)->get('/admin/users')->assertForbidden();
    $this->actingAs($user)->get('/admin/users/create')->assertForbidden();
    $this->actingAs($user)->get("/admin/users/{$managedUser->id}/edit")->assertForbidden();
});
