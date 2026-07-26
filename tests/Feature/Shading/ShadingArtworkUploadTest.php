<?php

namespace Tests\Feature\Shading;

use App\Models\Game;
use App\Models\GameRegion;
use App\Models\GameVersion;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ShadingArtworkUploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_undersized_artwork_returns_json_validation_error(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create([
            'routePath' => 'shade-demo',
        ]);

        $response = $this->actingAs($admin)->postJson(
            route('shading.builder.artwork', $game),
            [
                'artwork' => $this->makePngUpload(204, 192),
            ],
        );

        $response
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['artwork']);

        $this->assertStringContainsString(
            '500',
            $response->json('errors.artwork.0'),
        );
    }

    public function test_admin_can_upload_and_replace_artwork(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create([
            'routePath' => 'shade-demo',
        ]);
        $draft = GameVersion::factory()->forGame($game)->draft()->create([
            'version' => 1,
            'revision' => 1,
        ]);

        $first = $this->actingAs($admin)->postJson(
            route('shading.builder.artwork', $game),
            [
                'artwork' => $this->makePngUpload(640, 640),
            ],
        );

        $first
            ->assertOk()
            ->assertJsonPath('replaced', false)
            ->assertJsonPath('draft.width', 640)
            ->assertJsonPath('draft.height', 640);

        $this->assertNotNull($first->json('draft.previewArtworkUrl'));

        GameRegion::factory()->create([
            'game_version_id' => $draft->id,
            'key' => 'sun',
            'name' => 'Sun',
        ]);

        $second = $this->actingAs($admin)->postJson(
            route('shading.builder.artwork', $game),
            [
                'artwork' => $this->makePngUpload(700, 700),
            ],
        );

        $second
            ->assertOk()
            ->assertJsonPath('replaced', true)
            ->assertJsonPath('draft.width', 700)
            ->assertJsonPath('draft.height', 700)
            ->assertJsonPath('draft.revision', $first->json('draft.revision') + 1);

        $this->assertDatabaseCount('game_regions', 0);
    }

    private function makePngUpload(int $width, int $height): UploadedFile
    {
        $image = imagecreatetruecolor($width, $height);
        $color = imagecolorallocate($image, 34, 197, 94);
        imagefilledrectangle($image, 0, 0, $width, $height, $color);

        ob_start();
        imagepng($image);
        $contents = ob_get_clean();
        imagedestroy($image);

        $path = tempnam(sys_get_temp_dir(), 'artwork');
        file_put_contents($path, $contents);

        return new UploadedFile($path, 'artwork.png', 'image/png', null, true);
    }
}
