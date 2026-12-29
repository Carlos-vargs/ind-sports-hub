<?php

namespace Database\Seeders;

use App\Support\RoleCatalog;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class EventPermissionSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['competition-expenses.view', 'competition-expenses.manage'] as $name) {
            $permission = Permission::findOrCreate($name, 'web');
            if ($permission->wasRecentlyCreated) {
                foreach (RoleCatalog::permissions() as $role => $permissions) {
                    if (in_array($name, $permissions, true)) {
                        Role::where('name', $role)->first()?->givePermissionTo($permission);
                    }
                }
            }
        }
        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
