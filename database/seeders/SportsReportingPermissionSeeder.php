<?php

namespace Database\Seeders;

use App\Support\PermissionCatalog;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class SportsReportingPermissionSeeder extends Seeder
{
    public function run(): void
    {
        foreach (PermissionCatalog::names() as $name) {
            if (str_starts_with($name, 'budget.') || str_starts_with($name, 'sports-history.') || $name === 'reports.view-all') {
                $permission = Permission::findOrCreate($name);
                Role::where('name', 'Administrador')->first()?->givePermissionTo($permission);
            }
        }
        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
