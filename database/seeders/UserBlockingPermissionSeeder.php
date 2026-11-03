<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class UserBlockingPermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permission = Permission::findOrCreate('users.block', 'web');
        Role::where('name', 'Administrador')->where('guard_name', 'web')->first()?->givePermissionTo($permission);
        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
