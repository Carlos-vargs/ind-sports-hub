<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoUserSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            $this->command?->warn('Demo user seeding is disabled outside local and testing environments.');

            return;
        }

        $user = User::query()->updateOrCreate(
            ['email' => 'demo@ind-sports-hub.test'],
            [
                'first_name' => 'Usuario',
                'last_name' => 'Demo IND',
                'name' => 'Usuario Demo IND',
                'phone' => '+505 8888 8888',
                'department' => 'Managua',
                'address' => 'Managua, Nicaragua',
                'email_verified_at' => now(),
                'password' => Hash::make('demo-password'),
            ],
        );

        $user->syncRoles('Administrador');
    }
}
