<?php

namespace Database\Factories;

use App\Enums\GameVersionState;
use App\Models\Game;
use App\Models\GameVersion;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<GameVersion>
 */
class GameVersionFactory extends Factory
{
    protected $model = GameVersion::class;

    public function definition(): array
    {
        return [
            'game_id' => Game::factory()->shading(),
            'version' => 1,
            'state' => GameVersionState::Draft,
            'revision' => 1,
            'width' => 512,
            'height' => 512,
            'original_artwork_path' => null,
            'preview_artwork_path' => null,
            'thumbnail_path' => null,
            'mask_path' => null,
            'reference_image_path' => null,
            'editor_state' => ['regions' => []],
            'settings' => [
                'allowUndo' => true,
                'allowEraser' => true,
                'allowHints' => true,
                'palette' => ['#ef4444', '#22c55e', '#3b82f6', '#111827'],
                'brushSizes' => [8, 16, 28, 40],
                'defaultBrushSize' => 16,
            ],
            'rewards' => [
                'starThresholds' => [70, 85, 95],
            ],
            'definition_json' => null,
            'difficulty_score' => null,
            'difficulty_level' => null,
            'created_by' => null,
            'published_at' => null,
        ];
    }

    public function draft(): static
    {
        return $this->state(fn (): array => [
            'state' => GameVersionState::Draft,
            'published_at' => null,
            'definition_json' => null,
        ]);
    }

    public function published(): static
    {
        return $this->state(function (): array {
            $identifier = fake()->uuid();
            $previewPath = "shading/previews/{$identifier}.png";
            $maskPath = "shading/masks/{$identifier}.png";

            return [
                'state' => GameVersionState::Published,
                'original_artwork_path' => "shading/originals/{$identifier}.png",
                'preview_artwork_path' => $previewPath,
                'thumbnail_path' => "shading/thumbnails/{$identifier}.png",
                'mask_path' => $maskPath,
                'published_at' => now(),
                'definition_json' => [
                    'version' => 1,
                    'width' => 512,
                    'height' => 512,
                    'artworkPath' => $previewPath,
                    'maskPath' => $maskPath,
                    'regions' => [],
                ],
            ];
        });
    }

    public function forGame(Game $game): static
    {
        return $this->state(fn (): array => [
            'game_id' => $game->id,
        ]);
    }

    public function createdBy(User $user): static
    {
        return $this->state(fn (): array => [
            'created_by' => $user->id,
        ]);
    }
}
