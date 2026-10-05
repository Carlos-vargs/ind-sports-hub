<?php

namespace Database\Seeders;

use App\Models\Federation;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UseCaseUserSeeder extends Seeder
{
    public const DEMO_FEDERATIONS = ['FDA', 'FDB', 'FDBE', 'FDN', 'FDT', 'FDV'];

    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            $this->command?->warn('Los usuarios de demostración solo se crean en local o testing.');

            return;
        }
        $this->call(UseCaseRoleSeeder::class);
        if (! is_string(config('demo.user_password')) || config('demo.user_password') === '') {
            $this->command?->warn('Configura DEMO_USER_PASSWORD en el entorno local para crear usuarios de demostración.');

            return;
        }
        foreach ([
            'finanzas' => 'Responsable financiero IND',
            'planificacion' => 'Planificación IND',
            'codireccion' => 'Codirección IND',
        ] as $slug => $role) {
            $this->createDemoUser($slug.'@ind-sports-hub.test', $role, $role);
        }
        $federations = Federation::whereIn('acronym', self::DEMO_FEDERATIONS)
            ->where('name', 'like', 'Federación Demo de %')->get();
        foreach ($federations as $federation) {
            foreach (['encargado' => 'Encargado de federación', 'moderador' => 'Moderador de federación'] as $slug => $role) {
                $user = $this->createDemoUser($slug.'.'.strtolower($federation->acronym).'@ind-sports-hub.test', $role.' '.$federation->acronym, $role);
                if ($user) {
                    $user->federations()->syncWithoutDetaching([$federation->id]);
                }
            }
        }
    }

    private function createDemoUser(string $email, string $name, string $role): ?User
    {
        // Never overwrite an existing account's password, profile, or assigned roles.
        if (User::where('email', $email)->exists()) {
            return null;
        }
        $user = User::create([
            'first_name' => 'Demo', 'last_name' => $name, 'name' => 'Demo '.$name,
            'email' => $email, 'password' => Hash::make(config('demo.user_password')),
        ]);
        $user->forceFill(['email_verified_at' => now()])->save();
        $user->assignRole($role);

        return $user;
    }
}
