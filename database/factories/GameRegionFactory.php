<?php

namespace Database\Factories;

use App\Models\GameRegion;
use App\Models\GameVersion;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<GameRegion>
 */
class GameRegionFactory extends Factory
{
    protected $model = GameRegion::class;

    public function definition(): array
    {
        return [
            'game_version_id' => GameVersion::factory(),
            'key' => 'region_'.fake()->unique()->numerify('##'),
            'name' => fake()->words(2, true),
            'mask_color' => sprintf('#%06X', fake()->numberBetween(1, 0xFFFFFE)),
            'target_color' => fake()->hexColor(),
            'required' => true,
            'required_coverage' => 0.8,
            'color_tolerance' => 40,
            'hint' => fake()->optional()->sentence(),
            'points' => 10,
            'sort_order' => 0,
            'pixel_count' => 100,
            'bounds_json' => [
                'minX' => 0,
                'minY' => 0,
                'maxX' => 50,
                'maxY' => 50,
            ],
        ];
    }

    public function optional(): static
    {
        return $this->state(fn (): array => [
            'required' => false,
            'points' => 5,
        ]);
    }
}
