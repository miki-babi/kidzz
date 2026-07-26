<?php

namespace Database\Factories;

use App\Enums\GameAttemptStatus;
use App\Models\Game;
use App\Models\GameAttempt;
use App\Models\GameVersion;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<GameAttempt>
 */
class GameAttemptFactory extends Factory
{
    protected $model = GameAttempt::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'game_id' => Game::factory()->shading()->active(),
            'game_version_id' => fn (array $attributes): int => GameVersion::factory()
                ->published()
                ->create(['game_id' => $attributes['game_id']])
                ->id,
            'game_history_id' => null,
            'status' => GameAttemptStatus::InProgress,
            'started_at' => now(),
            'ended_at' => null,
            'score' => null,
            'stars' => null,
            'check_count' => 0,
            'hint_count' => 0,
            'undo_count' => 0,
            'redo_count' => 0,
            'overall_coverage' => null,
            'overall_color_accuracy' => null,
            'out_of_bounds_percentage' => null,
            'summary_json' => null,
        ];
    }

    public function completed(): static
    {
        return $this->state(fn (): array => [
            'status' => GameAttemptStatus::Completed,
            'ended_at' => now(),
            'score' => 90,
            'stars' => 2,
            'check_count' => 2,
            'overall_coverage' => 0.9,
            'overall_color_accuracy' => 0.95,
            'out_of_bounds_percentage' => 0.05,
        ]);
    }

    public function abandoned(): static
    {
        return $this->state(fn (): array => [
            'status' => GameAttemptStatus::Abandoned,
            'ended_at' => now(),
        ]);
    }
}
