<?php

use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

test('the seeder establishes administrador as the only initial role', function () {
    $this->seed(RolePermissionSeeder::class);

    expect(Role::query()->pluck('name')->all())->toBe(['Administrador'])
        ->and(Role::findByName('Administrador')->hasPermissionTo('roles.manage'))->toBeTrue()
        ->and(Role::findByName('Administrador')->hasPermissionTo('users.update'))->toBeTrue();
});

test('an administrator can create a role with permissions', function () {
    $administrator = User::factory()->create();
    $administrator->givePermissionTo(Permission::findOrCreate('roles.manage'));
    $permissions = collect([
        Permission::findOrCreate('federations.view'),
        Permission::findOrCreate('athletes.view'),
    ]);

    $response = $this->actingAs($administrator)->post('/admin/roles', [
        'name' => 'Consulta deportiva',
        'permission_ids' => $permissions->pluck('id')->all(),
    ]);

    $role = Role::findByName('Consulta deportiva');
    $response->assertSessionHasNoErrors()->assertRedirect("/admin/roles/{$role->id}/edit");
    expect($role->permissions()->pluck('name')->all())
        ->toEqualCanonicalizing(['federations.view', 'athletes.view']);
});

test('the administrador name is immutable while its permissions remain editable', function () {
    $administrator = User::factory()->create();
    $administrator->givePermissionTo(Permission::findOrCreate('roles.manage'));
    $role = Role::findOrCreate('Administrador');
    $permission = Permission::findOrCreate('users.view');

    $this->actingAs($administrator)
        ->put("/admin/roles/{$role->id}", [
            'name' => 'Nombre alterado',
            'permission_ids' => [$permission->id],
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    expect($role->refresh()->name)->toBe('Administrador')
        ->and($role->hasPermissionTo('users.view'))->toBeTrue();
});

test('role administration requires roles manage permission', function () {
    $user = User::factory()->create();
    $role = Role::findOrCreate('Administrador');

    $this->actingAs($user)->get('/admin/roles')->assertForbidden();
    $this->actingAs($user)->get('/admin/roles/create')->assertForbidden();
    $this->actingAs($user)->get("/admin/roles/{$role->id}/edit")->assertForbidden();
});
