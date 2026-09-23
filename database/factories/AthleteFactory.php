<?php

namespace Database\Factories;

use App\Models\Athlete;
use App\Models\Federation;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Athlete>
 */
class AthleteFactory extends Factory
{
    public function definition(): array
    {
        return [
            'federation_id' => Federation::factory(),
            'first_name' => fake()->firstName(),
            'last_name' => fake()->lastName(),
            'discipline' => fake()->randomElement([
                'Atletismo',
                'Baloncesto',
                'Béisbol',
                'Natación',
                'Taekwondo',
                'Voleibol',
            ]),
            'category' => fake()->randomElement(['Mayor', 'Juvenil', 'Élite']),
            'status' => 'active',
            'profile_image_path' => null,
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (): array => ['status' => 'inactive']);
    }
}
