<?php

namespace Database\Seeders;

use App\Support\PermissionCatalog;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        $adminPermissions = collect(PermissionCatalog::names())
            ->map(fn (string $permission) => Permission::findOrCreate($permission));

        $administrator = Role::findOrCreate('Administrador');
        $administrator->syncPermissions($adminPermissions);

        $this->call(UseCaseRoleSeeder::class);

        foreach ([
            'super-admin',
            'ind-admin',
            'federation-manager',
            'technical-staff',
            'viewer',
        ] as $roleName) {
            $legacyRole = Role::query()->where('name', $roleName)->first();

            if (! $legacyRole) {
                continue;
            }

            if ($roleName === 'ind-admin') {
                $legacyRole->users->each(
                    fn ($user) => $user->syncRoles($administrator),
                );
            }

            if (! $legacyRole->users()->exists()) {
                $legacyRole->delete();
            }
        }
    }
}
