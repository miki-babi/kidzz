<?php

namespace Database\Factories;

use App\Models\GameAttempt;
use App\Models\GameAttemptCheck;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<GameAttemptCheck>
 */
class GameAttemptCheckFactory extends Factory
{
    protected $model = GameAttemptCheck::class;

    public function definition(): array
    {
        return [
            'game_attempt_id' => GameAttempt::factory(),
            'idempotency_token' => (string) Str::uuid(),
            'sequence' => 1,
            'score' => 80,
            'stars' => 1,
            'completed' => false,
            'overall_coverage' => 0.75,
            'overall_color_accuracy' => 0.8,
            'out_of_bounds_percentage' => 0.1,
            'response_json' => [],
        ];
    }
}
