<?php

namespace Database\Factories;

use App\Models\Federation;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Federation>
 */
class FederationFactory extends Factory
{
    public function definition(): array
    {
        $sport = fake()->randomElement([
            'Atletismo',
            'Baloncesto',
            'Béisbol',
            'Natación',
            'Taekwondo',
            'Voleibol',
        ]);

        return [
            'name' => "Federación Demo de {$sport} ".fake()->unique()->numerify('####'),
            'acronym' => 'FD'.fake()->unique()->numerify('####'),
            'headquarters' => fake()->randomElement(['Managua', 'León', 'Granada', 'Estelí']),
            'description' => "Organización deportiva de demostración dedicada al desarrollo de {$sport}.",
        ];
    }
}
