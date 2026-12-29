<?php

namespace Database\Seeders;

use App\Models\Athlete;
use App\Models\Federation;
use App\Models\FederationActivity;
use Illuminate\Database\Seeder;

class FederationSeeder extends Seeder
{
    public function run(): void
    {
        $federations = [
            [
                'name' => 'Federación Demo de Atletismo',
                'acronym' => 'FDA',
                'headquarters' => 'Managua',
                'description' => 'Organización ficticia para la coordinación y desarrollo del atletismo nacional.',
                'social_links' => [
                    'facebook' => 'https://www.facebook.com/fda.demo',
                    'instagram' => 'https://www.instagram.com/fda.demo',
                    'youtube' => 'https://www.youtube.com/@fda-demo',
                    'website' => 'https://example.com/fda-demo',
                ],
            ],
            [
                'name' => 'Federación Demo de Baloncesto',
                'acronym' => 'FDB',
                'headquarters' => 'Managua',
                'description' => 'Entidad de demostración para clubes, selecciones y competencias de baloncesto.',
                'social_links' => [
                    'facebook' => 'https://www.facebook.com/fdb.demo',
                    'instagram' => 'https://www.instagram.com/fdb.demo',
                    'youtube' => 'https://www.youtube.com/@fdb-demo',
                ],
            ],
            [
                'name' => 'Federación Demo de Béisbol',
                'acronym' => 'FDBE',
                'headquarters' => 'León',
                'description' => 'Registro ficticio para organizar programas y actividades nacionales de béisbol.',
                'social_links' => [
                    'facebook' => 'https://www.facebook.com/fdbe.demo',
                    'instagram' => 'https://www.instagram.com/fdbe.demo',
                    'website' => 'https://example.com/fdbe-demo',
                ],
            ],
            [
                'name' => 'Federación Demo de Natación',
                'acronym' => 'FDN',
                'headquarters' => 'Managua',
                'description' => 'Organización ficticia dedicada al desarrollo competitivo de deportes acuáticos.',
                'social_links' => [
                    'facebook' => 'https://www.facebook.com/fdn.demo',
                    'instagram' => 'https://www.instagram.com/fdn.demo',
                    'youtube' => 'https://www.youtube.com/@fdn-demo',
                ],
            ],
            [
                'name' => 'Federación Demo de Taekwondo',
                'acronym' => 'FDT',
                'headquarters' => 'Estelí',
                'description' => 'Entidad de demostración para escuelas, atletas y eventos nacionales de taekwondo.',
                'social_links' => [
                    'facebook' => 'https://www.facebook.com/fdt.demo',
                    'instagram' => 'https://www.instagram.com/fdt.demo',
                    'website' => 'https://example.com/fdt-demo',
                ],
            ],
            [
                'name' => 'Federación Demo de Voleibol',
                'acronym' => 'FDV',
                'headquarters' => 'Granada',
                'description' => 'Registro ficticio para la promoción y seguimiento del voleibol federado.',
                'social_links' => [
                    'facebook' => 'https://www.facebook.com/fdv.demo',
                    'instagram' => 'https://www.instagram.com/fdv.demo',
                    'youtube' => 'https://www.youtube.com/@fdv-demo',
                ],
            ],
        ];

        foreach ($federations as $federation) {
            $model = Federation::query()->updateOrCreate(
                ['acronym' => $federation['acronym']],
                $federation,
            );

            $this->seedAthletes($model);
            $this->seedActivities($model);
        }
    }

    private function seedAthletes(Federation $federation): void
    {
        $firstNames = [
            'Andrea', 'Carlos', 'Daniela', 'Eduardo', 'Fernanda', 'Gabriel',
            'Isabel', 'Javier', 'Karla', 'Luis', 'Mariana', 'Nicolás',
            'Paola', 'Rafael', 'Sofía', 'Tomás', 'Valeria', 'Xavier',
        ];
        $lastNames = [
            'Aguilar', 'Bermúdez', 'Castillo', 'Díaz', 'Espinoza', 'Flores',
            'García', 'Herrera', 'López', 'Martínez', 'Navarro', 'Ortega',
            'Pérez', 'Ramírez', 'Sánchez', 'Torres', 'Vargas', 'Zamora',
        ];

        foreach ($firstNames as $index => $firstName) {
            Athlete::query()->updateOrCreate(
                [
                    'federation_id' => $federation->id,
                    'first_name' => $firstName,
                    'last_name' => $lastNames[$index],
                ],
                [
                    'discipline' => str_replace(['Federación Demo de ', 'Federación Demo '], '', $federation->name),
                    'category' => $index % 3 === 0 ? 'Élite' : 'Mayor',
                    'status' => 'active',
                ],
            );
        }
    }

    private function seedActivities(Federation $federation): void
    {
        foreach (range(1, 6) as $activityNumber) {
            FederationActivity::query()->updateOrCreate(
                [
                    'federation_id' => $federation->id,
                    'title' => "Actividad demostrativa {$activityNumber}",
                ],
                ['occurred_at' => now()->subDays($activityNumber * 4)],
            );
        }
    }
}
