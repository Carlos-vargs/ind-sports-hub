<?php

use App\Models\Federation;
use App\Models\User;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

test('user filters combine without duplicate rows and counts cover all pages', function () {
    $actor = User::factory()->create();
    $actor->givePermissionTo(Permission::findOrCreate('users.view'));
    $role = Role::findOrCreate('Consulta');
    $federation = Federation::factory()->create();
    $secondFederation = Federation::factory()->create();
    foreach (range(1, 17) as $number) {
        $user = User::factory()->create(['name' => "Persona {$number}"]);
        $user->assignRole($role);
        $user->federations()->attach([$federation->id, $secondFederation->id]);
    }
    $blocked = User::factory()->create(['name' => 'Persona bloqueada']);
    $blocked->forceFill(['blocked_at' => now()])->save();
    $query = http_build_query(['q' => 'pErSoNa', 'role_id' => $role->id, 'federation_id' => $federation->id, 'state' => 'enabled']);
    $this->actingAs($actor)->get("/admin/users?{$query}")->assertOk()->assertInertia(fn ($page) => $page
        ->has('users.data', 15)->where('users.total', 17)->where('counts.total', 17)
        ->where('counts.enabled', 17)->where('counts.blocked', 0)->where('counts.without_role', 0));
    $this->get("/admin/users?{$query}&page=2")->assertInertia(fn ($page) => $page
        ->has('users.data', 2)->where('counts.total', 17)->where('users.current_page', 2));
    $this->get('/admin/users?state=blocked')->assertInertia(fn ($page) => $page
        ->has('users.data', 1)->where('counts.blocked', 1)->where('counts.without_role', 1));
});

test('search treats sql wildcard characters literally and empty results have zero counts', function () {
    $actor = User::factory()->create();
    $actor->givePermissionTo(Permission::findOrCreate('users.view'));
    $this->actingAs($actor)->get('/admin/users?q=%25')->assertInertia(fn ($page) => $page
        ->has('users.data', 0)->where('counts.total', 0)->where('counts.enabled', 0)->where('counts.blocked', 0));
    $this->get('/admin/users?state=unexpected')->assertSessionHasErrors('state');
    $this->get('/admin/users?role_id=999999')->assertSessionHasErrors('role_id');
});

test('role filters and indicators count roles rather than assigned users', function () {
    $actor = User::factory()->create();
    $actor->givePermissionTo(Permission::findOrCreate('roles.manage'));
    $permission = Permission::findOrCreate('athletes.view');
    $assigned = Role::findOrCreate('Consulta asignada');
    $empty = Role::findOrCreate('Consulta vacía');
    $assigned->givePermissionTo($permission);
    $empty->givePermissionTo($permission);
    $actor->assignRole($assigned);
    User::factory()->create()->assignRole($assigned);
    $this->actingAs($actor)->get("/admin/roles?q=consulta&permission_id={$permission->id}&assignment=assigned")
        ->assertOk()->assertInertia(fn ($page) => $page
        ->has('roles.data', 1)->where('roles.data.0.users_count', 2)
        ->where('counts.total', 1)->where('counts.assigned', 1)->where('counts.unassigned', 0)->where('counts.permissions', 2));
    $this->get('/admin/roles?assignment=unassigned')->assertInertia(fn ($page) => $page
        ->has('roles.data', 1)->where('counts.unassigned', 1));
    $this->get('/admin/roles?q=missing')->assertInertia(fn ($page) => $page
        ->has('roles.data', 0)->where('counts.total', 0)->where('counts.permissions', 2));
});
