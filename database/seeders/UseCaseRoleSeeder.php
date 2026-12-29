<?php

namespace Database\Seeders;

use App\Support\PermissionCatalog;
use App\Support\RoleCatalog;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class UseCaseRoleSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(EventPermissionSeeder::class);
        app(PermissionRegistrar::class)->forgetCachedPermissions();
        $newScope = false;
        foreach (PermissionCatalog::names() as $name) {
            $permission = Permission::findOrCreate($name, 'web');
            if ($name === 'federations.access-all' && $permission->wasRecentlyCreated) {
                $newScope = true;
            }
        }
        foreach (RoleCatalog::permissions() as $name => $permissions) {
            $role = Role::firstOrCreate(['name' => $name, 'guard_name' => 'web']);
            if ($role->wasRecentlyCreated) {
                $role->syncPermissions($permissions);
            }
        }
        // Add the new scope without resetting permissions edited in the administrator UI.
        if ($newScope) {
            Role::findByName('Administrador')->givePermissionTo('federations.access-all');
        }
        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
