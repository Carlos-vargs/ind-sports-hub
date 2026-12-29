<?php

use App\Models\User;
use App\Support\PermissionCatalog;
use App\Support\RoleCatalog;
use Database\Seeders\RolePermissionSeeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

test('the seeder establishes the use case roles', function () {
    $this->seed(RolePermissionSeeder::class);

    expect(Role::query()->pluck('name')->all())->toEqualCanonicalizing(array_keys(RoleCatalog::permissions()))
        ->and(Permission::query()->pluck('name')->all())
        ->toEqualCanonicalizing(PermissionCatalog::names())
        ->and(Role::findByName('Administrador')->hasPermissionTo('roles.manage'))->toBeTrue()
        ->and(Role::findByName('Administrador')->hasPermissionTo('users.update'))->toBeTrue()
        ->and(Role::findByName('Administrador')->hasPermissionTo('users.block'))->toBeTrue();
});

test('role forms receive the permission catalog metadata', function () {
    $administrator = User::factory()->create();
    $administrator->givePermissionTo(Permission::findOrCreate('roles.manage'));
    $this->seed(RolePermissionSeeder::class);

    $this->actingAs($administrator)
        ->get('/admin/roles/create')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Roles/Create')
            ->has('permissions', count(PermissionCatalog::names()))
            ->where('permissions.0.name', 'roles.manage')
            ->where('permissions.0.label', 'Administrar roles')
            ->where('permissions.0.group_label', 'Roles y permisos'));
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
