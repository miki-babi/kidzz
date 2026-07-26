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

    public function test_publishing_preserves_frontend_definition_without_recalculating_aggregates(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('shading/previews/example.png', 'frontend-generated-preview');
        Storage::disk('public')->put('shading/masks/example.png', 'frontend-generated-mask');

        $creator = User::factory()->create();
        $game = Game::factory()->shading()->create();
        $draft = GameVersion::factory()->forGame($game)->draft()->create([
            'version' => 1,
            'width' => 800,
            'height' => 600,
            'preview_artwork_path' => 'shading/previews/example.png',
            'mask_path' => 'shading/masks/example.png',
            'difficulty_score' => 37.50,
            'difficulty_level' => 2,
        ]);

        GameRegion::factory()->create([
            'game_version_id' => $draft->id,
            'key' => 'sun',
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
        $this->assertSame(1234, $published->definition_json['regions'][0]['pixelCount']);
        $this->assertSame(37.5, (float) $published->definition_json['difficultyScore']);
        $this->assertArrayNotHasKey('edgeComplexity', $published->definition_json);
        $this->assertDatabaseHas('game_versions', [
            'game_id' => $game->id,
            'version' => 2,
            'state' => GameVersionState::Draft->value,
        ]);
    }

    public function test_publishing_requires_artwork_dimensions(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('shading/previews/example.png', 'frontend-generated-preview');
        Storage::disk('public')->put('shading/masks/example.png', 'frontend-generated-mask');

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
}
