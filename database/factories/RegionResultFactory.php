<?php

namespace Database\Factories;

use App\Models\GameAttemptCheck;
use App\Models\RegionResult;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RegionResult>
 */
class RegionResultFactory extends Factory
{
    protected $model = RegionResult::class;

    public function definition(): array
    {
        return [
            'game_attempt_check_id' => GameAttemptCheck::factory(),
            'game_region_id' => null,
            'region_key' => 'region_'.fake()->unique()->numerify('###'),
            'coverage' => 0.8,
            'color_accuracy' => 0.95,
            'passed' => true,
        ];
    }
}
