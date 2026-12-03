<?php

namespace Database\Factories;

use App\Enums\GameEngine;
use App\Enums\GameLevel;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Game>
 */
class GameFactory extends Factory
{
    protected $model = Game::class;

    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);

        return [
            'name' => Str::title($name),
            'description' => fake()->sentence(),
            'category' => fake()->randomElement(['Motor', 'Language', 'Social', 'Cognitive']),
            'routePath' => Str::slug($name).'-'.fake()->unique()->numerify('###'),
            'engine' => GameEngine::Matching,
            'available_on_web' => true,
            'available_on_mobile' => true,
            'imagePath' => null,
            'status' => GameStatus::Active,
            'level' => GameLevel::One,
            'min_age' => 3,
            'max_age' => 8,
            'target_skills' => [],
            'skill_awards' => [],
            'hints' => [],
            'hint_penalty_threshold' => 2,
            'retry_penalty_threshold' => 2,
            'score_regression' => 5,
            'skill_regressions' => [],
            'learning_objectives' => [],
            'sensory_characteristics' => [],
            'gameplay' => [],
            'matching_config' => null,
            'emotions_config' => null,
            'story_config' => null,
            'speech_config' => null,
            'voice_config' => null,
            'created_by' => null,
        ];
    }

    public function shading(): static
    {
        return $this->state(fn (): array => [
            'engine' => GameEngine::Shading,
            'routePath' => 'shade-'.fake()->unique()->numerify('####'),
            'category' => 'Fine Motor',
        ]);
    }

    public function tracing(): static
    {
        return $this->state(fn (): array => [
            'engine' => GameEngine::Tracing,
            'routePath' => 'trace-'.fake()->unique()->numerify('####'),
            'category' => 'Communication Skill',
        ]);
    }

    public function matching(): static
    {
        return $this->state(fn (): array => [
            'engine' => GameEngine::Matching,
        ]);
    }

    public function emotions(): static
    {
        return $this->state(fn (): array => [
            'engine' => GameEngine::Emotions,
        ]);
    }

    public function story(): static
    {
        return $this->state(fn (): array => [
            'engine' => GameEngine::Story,
            'category' => 'Language',
            'available_on_web' => false,
            'available_on_mobile' => true,
        ]);
    }

    public function speech(): static
    {
        return $this->state(fn (): array => [
            'engine' => GameEngine::Speech,
            'category' => 'Language',
            'available_on_web' => false,
            'available_on_mobile' => true,
        ]);
    }

    public function active(): static
    {
        return $this->state(fn (): array => [
            'status' => GameStatus::Active,
        ]);
    }

    public function draft(): static
    {
        return $this->state(fn (): array => [
            'status' => GameStatus::Draft,
        ]);
    }

    public function inactive(): static
    {
        return $this->state(fn (): array => [
            'status' => GameStatus::Inactive,
        ]);
    }

    public function createdBy(User $user): static
    {
        return $this->state(fn (): array => [
            'created_by' => $user->id,
        ]);
    }
}
