<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        $adminPermissions = collect([
            'roles.manage',
            'users.view',
            'users.create',
            'users.update',
            'federations.view',
            'federations.create',
            'federations.assign',
            'federations.update',
            'athletes.view',
            'athletes.create',
            'athletes.update',
        ])->map(fn (string $permission) => Permission::findOrCreate($permission));

        $administrator = Role::findOrCreate('Administrador');
        $administrator->syncPermissions($adminPermissions);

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
