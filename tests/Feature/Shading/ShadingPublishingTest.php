<?php

namespace Tests\Feature\Shading;

use App\Actions\Games\Shading\PublishShadingVersion;
use App\Enums\GameVersionState;
use App\Models\Game;
use App\Models\GameRegion;
use App\Models\GameVersion;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class ShadingPublishingTest extends TestCase
{
    use RefreshDatabase;

    public function test_publishing_recalculates_aggregates_from_mask_and_clones_next_draft(): void
    {
        Storage::fake('public');

        $maskColor = '#010000';
        $this->putPng('shading/originals/example.png', 80, 60, '#ffffff');
        $this->putPng('shading/previews/example.png', 80, 60, '#ffffff');
        $this->putPng('shading/thumbnails/example.png', 64, 64, '#ffffff');
        $this->putPng('shading/masks/example.png', 80, 60, $maskColor);

        $creator = User::factory()->create();
        $game = Game::factory()->shading()->create();
        $draft = GameVersion::factory()->forGame($game)->draft()->create([
            'version' => 1,
            'width' => 80,
            'height' => 60,
            'original_artwork_path' => 'shading/originals/example.png',
            'preview_artwork_path' => 'shading/previews/example.png',
            'thumbnail_path' => 'shading/thumbnails/example.png',
            'mask_path' => 'shading/masks/example.png',
            'difficulty_score' => 37.50,
            'difficulty_level' => 2,
        ]);

        GameRegion::factory()->create([
            'game_version_id' => $draft->id,
            'key' => 'sun',
            'mask_color' => $maskColor,
            'required' => true,
            'pixel_count' => 1234,
            'bounds_json' => [
                'minX' => 10,
                'minY' => 20,
                'maxX' => 100,
                'maxY' => 120,
            ],
        ]);

        $published = app(PublishShadingVersion::class)->handle($game, $creator);

        $this->assertSame(GameVersionState::Published, $published->state);
        $this->assertSame(80 * 60, $published->definition_json['regions'][0]['pixelCount']);
        $this->assertArrayHasKey('edgeComplexity', $published->definition_json);
        $this->assertArrayHasKey('difficultyScore', $published->definition_json);
        $this->assertNotSame(37.5, (float) $published->definition_json['difficultyScore']);
        $this->assertDatabaseHas('game_versions', [
            'game_id' => $game->id,
            'version' => 2,
            'state' => GameVersionState::Draft->value,
        ]);
    }

    public function test_publishing_requires_artwork_dimensions(): void
    {
        Storage::fake('public');
        $this->putPng('shading/previews/example.png', 80, 60, '#ffffff');
        $this->putPng('shading/masks/example.png', 80, 60, '#010000');

        $creator = User::factory()->create();
        $game = Game::factory()->shading()->create();

        GameVersion::factory()->forGame($game)->draft()->create([
            'width' => null,
            'height' => null,
            'preview_artwork_path' => 'shading/previews/example.png',
            'mask_path' => 'shading/masks/example.png',
        ]);

        $this->expectException(ValidationException::class);

        app(PublishShadingVersion::class)->handle($game, $creator);
    }

    private function putPng(string $path, int $width, int $height, string $hexColor): void
    {
        $image = imagecreatetruecolor($width, $height);
        $rgb = sscanf(ltrim($hexColor, '#'), '%02x%02x%02x');
        $color = imagecolorallocate($image, $rgb[0], $rgb[1], $rgb[2]);
        imagefilledrectangle($image, 0, 0, $width - 1, $height - 1, $color);

        ob_start();
        imagepng($image);
        $contents = ob_get_clean();
        imagedestroy($image);

        Storage::disk('public')->put($path, $contents);
    }
}
