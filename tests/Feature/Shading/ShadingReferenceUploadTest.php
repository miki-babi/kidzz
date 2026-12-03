<?php

namespace Tests\Feature\Shading;

use App\Actions\Games\Shading\PublishShadingVersion;
use App\Enums\GameVersionState;
use App\Models\Game;
use App\Models\GameRegion;
use App\Models\GameVersion;
use App\Models\User;
use App\Support\ShadingConfigPresenter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ShadingReferenceUploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_upload_reference_image_for_draft(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create([
            'routePath' => 'shade-reference',
        ]);
        GameVersion::factory()->forGame($game)->draft()->create([
            'version' => 1,
            'revision' => 1,
        ]);

        $response = $this->actingAs($admin)->post(
            route('shading.builder.reference', $game),
            [
                'reference' => $this->makePngUpload(512, 512, '#22c55e'),
            ],
            ['Accept' => 'application/json'],
        );

        $response->assertOk()
            ->assertJsonPath('replaced', false)
            ->assertJsonPath('draft.revision', 2);

        $this->assertNotNull($response->json('draft.referenceImageUrl'));

        $draft = GameVersion::query()
            ->where('game_id', $game->id)
            ->draft()
            ->firstOrFail();

        $this->assertNotNull($draft->reference_image_path);
        Storage::disk('public')->assertExists($draft->reference_image_path);
    }

    public function test_publishing_includes_reference_path_in_definition_and_play_payload(): void
    {
        Storage::fake('public');

        $creator = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $player = User::factory()->create(['onboarded' => true]);
        $game = Game::factory()->shading()->active()->create([
            'routePath' => 'shade-reference-publish',
        ]);

        $originalPath = 'shading/1/v1/original.png';
        $previewPath = 'shading/1/v1/preview.png';
        $thumbPath = 'shading/1/v1/thumb.png';
        $maskPath = 'shading/1/v1/mask.png';
        $referencePath = 'shading/1/v1/reference.png';

        $png = $this->makePngBytes(8, 8, '#ff0000');
        Storage::disk('public')->put($originalPath, $png);
        Storage::disk('public')->put($previewPath, $png);
        Storage::disk('public')->put($thumbPath, $png);
        Storage::disk('public')->put($maskPath, $png);
        Storage::disk('public')->put($referencePath, $png);

        $draft = GameVersion::factory()->forGame($game)->draft()->create([
            'version' => 1,
            'width' => 8,
            'height' => 8,
            'original_artwork_path' => $originalPath,
            'preview_artwork_path' => $previewPath,
            'thumbnail_path' => $thumbPath,
            'mask_path' => $maskPath,
            'reference_image_path' => $referencePath,
            'settings' => [
                'allowUndo' => true,
                'allowEraser' => true,
                'allowHints' => true,
                'palette' => ['#ef4444'],
                'brushSizes' => [8],
                'defaultBrushSize' => 8,
            ],
            'rewards' => [
                'starThresholds' => [70, 85, 95],
            ],
        ]);

        GameRegion::factory()->create([
            'game_version_id' => $draft->id,
            'key' => 'sun',
            'mask_color' => '#ff0000',
            'target_color' => '#f59e0b',
            'required' => true,
            'required_coverage' => 0.8,
            'color_tolerance' => 32,
            'points' => 10,
            'sort_order' => 0,
        ]);

        $published = app(PublishShadingVersion::class)->handle($game, $creator);

        $this->assertSame(GameVersionState::Published, $published->state);
        $this->assertSame($referencePath, $published->definition_json['referencePath']);

        $payload = ShadingConfigPresenter::toPlayPayload($published->fresh());
        $this->assertNotNull($payload['referenceUrl']);
        $this->assertStringContainsString($referencePath, (string) $payload['referenceUrl']);

        Sanctum::actingAs($player);

        $this->getJson('/api/games/'.$game->routePath)
            ->assertOk()
            ->assertJsonPath('game.shading.gameVersionId', $published->id);

        $referenceUrl = $this->getJson('/api/games/'.$game->routePath)
            ->json('game.shading.referenceUrl');

        $this->assertNotNull($referenceUrl);
        $this->assertStringContainsString($referencePath, (string) $referenceUrl);
    }

    public function test_published_play_payload_includes_reference_url(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::factory()->shading()->active()->create([
            'routePath' => 'shade-reference-play',
        ]);

        $referencePath = 'shading/refs/goal.png';
        $previewPath = 'shading/previews/example.png';
        $maskPath = 'shading/masks/example.png';

        Storage::disk('public')->put($referencePath, 'reference-bytes');
        Storage::disk('public')->put($previewPath, 'artwork-bytes');
        Storage::disk('public')->put($maskPath, 'mask-bytes');

        $version = GameVersion::factory()->forGame($game)->published()->create([
            'preview_artwork_path' => $previewPath,
            'mask_path' => $maskPath,
            'reference_image_path' => $referencePath,
            'definition_json' => [
                'version' => 1,
                'width' => 512,
                'height' => 512,
                'artworkPath' => $previewPath,
                'maskPath' => $maskPath,
                'referencePath' => $referencePath,
                'regions' => [],
                'settings' => [
                    'allowUndo' => true,
                    'allowEraser' => true,
                    'allowHints' => true,
                    'palette' => ['#ef4444'],
                    'brushSizes' => [16],
                    'defaultBrushSize' => 16,
                ],
                'rewards' => [
                    'starThresholds' => [70, 85, 95],
                ],
            ],
        ]);

        $this->assertSame(GameVersionState::Published, $version->state);

        $payload = ShadingConfigPresenter::toPlayPayload($version->fresh());
        $this->assertNotNull($payload);
        $this->assertNotNull($payload['referenceUrl']);
        $this->assertStringContainsString($referencePath, (string) $payload['referenceUrl']);

        Sanctum::actingAs($user);

        $this->getJson('/api/games/'.$game->routePath)
            ->assertOk()
            ->assertJsonPath('game.engine', 'shading')
            ->assertJsonPath('game.shading.gameVersionId', $version->id);

        $referenceUrl = $this->getJson('/api/games/'.$game->routePath)
            ->json('game.shading.referenceUrl');

        $this->assertNotNull($referenceUrl);
        $this->assertStringContainsString($referencePath, (string) $referenceUrl);
    }

    private function makePngUpload(int $width, int $height, string $hexColor): UploadedFile
    {
        $path = tempnam(sys_get_temp_dir(), 'reference');
        file_put_contents($path, $this->makePngBytes($width, $height, $hexColor));

        return new UploadedFile($path, 'reference.png', 'image/png', null, true);
    }

    private function makePngBytes(int $width, int $height, string $hexColor): string
    {
        $image = imagecreatetruecolor($width, $height);
        $rgb = sscanf(ltrim($hexColor, '#'), '%02x%02x%02x');
        $color = imagecolorallocate($image, $rgb[0], $rgb[1], $rgb[2]);
        imagefilledrectangle($image, 0, 0, $width, $height, $color);

        ob_start();
        imagepng($image);
        $contents = ob_get_clean();
        imagedestroy($image);

        return $contents === false ? '' : $contents;
    }
}
