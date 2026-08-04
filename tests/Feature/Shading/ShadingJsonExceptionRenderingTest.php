<?php

namespace Tests\Feature\Shading;

use App\Models\Game;
use App\Models\GameVersion;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ShadingJsonExceptionRenderingTest extends TestCase
{
    use RefreshDatabase;

    public function test_publish_validation_errors_return_json_when_accepting_json(): void
    {
        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create([
            'routePath' => 'shade-json-publish',
        ]);
        GameVersion::factory()->forGame($game)->draft()->create([
            'version' => 1,
            'width' => null,
            'height' => null,
        ]);

        $response = $this->actingAs($admin)->postJson(
            route('shading.builder.publish', $game),
        );

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['artwork']);
        $this->assertStringNotContainsString('<!DOCTYPE', $response->getContent());
    }

    public function test_artwork_validation_errors_return_json_when_accepting_json(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create([
            'routePath' => 'shade-json-artwork',
        ]);
        GameVersion::factory()->forGame($game)->draft()->create([
            'version' => 1,
        ]);

        $tinyPng = $this->makePngUpload(64, 64, '#ff0000');

        $response = $this->actingAs($admin)->post(
            route('shading.builder.artwork', $game),
            ['artwork' => $tinyPng],
            ['Accept' => 'application/json'],
        );

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['artwork']);
        $this->assertStringNotContainsString('<!DOCTYPE', $response->getContent());
    }

    private function makePngUpload(int $width, int $height, string $hexColor): UploadedFile
    {
        $image = imagecreatetruecolor($width, $height);
        $rgb = sscanf(ltrim($hexColor, '#'), '%02x%02x%02x');
        $color = imagecolorallocate($image, $rgb[0], $rgb[1], $rgb[2]);
        imagefilledrectangle($image, 0, 0, $width, $height, $color);

        ob_start();
        imagepng($image);
        $contents = ob_get_clean();
        imagedestroy($image);

        $path = tempnam(sys_get_temp_dir(), 'shade-png-');
        file_put_contents($path, $contents);

        return new UploadedFile($path, 'tiny.png', 'image/png', null, true);
    }
}
