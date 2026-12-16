<?php

namespace Tests\Feature\Shading;

use App\Enums\GameEngine;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\GameVersion;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ShadingVoiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_upload_game_voice_for_each_slot(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create();

        $upload = $this->actingAs($admin)
            ->post(route('shading.builder.voice', $game), [
                'slot' => 'instruction',
                'voice_en' => UploadedFile::fake()->createWithContent(
                    'en.mp3',
                    "\x49\x44\x33\x03\x00\x00\x00\x00\x00\x00",
                ),
                'voice_am' => UploadedFile::fake()->createWithContent(
                    'am.mp3',
                    "\x49\x44\x33\x03\x00\x00\x00\x00\x00\x00",
                ),
            ]);

        $upload->assertOk()
            ->assertJsonStructure(['voice' => ['instruction', 'success', 'prompts']]);

        $this->assertNotNull($upload->json('voice.instruction.en'));
        $this->assertNotNull($upload->json('voice.instruction.am'));

        $config = $game->fresh()->voice_config;

        $this->assertIsArray($config);
        $this->assertStringContainsString('instruction-en-', (string) $config['instruction']['en']);
        $this->assertStringContainsString('instruction-am-', (string) $config['instruction']['am']);
        Storage::disk('public')->assertExists($config['instruction']['en']);
        Storage::disk('public')->assertExists($config['instruction']['am']);

        $successUpload = $this->actingAs($admin)
            ->post(route('shading.builder.voice', $game), [
                'slot' => 'success',
                'voice_en' => UploadedFile::fake()->createWithContent(
                    'success-en.mp3',
                    "\x49\x44\x33\x03\x00\x00\x00\x00\x00\x00",
                ),
            ]);

        $successUpload->assertOk();

        $config = $game->fresh()->voice_config;

        $this->assertStringContainsString('success-en-', (string) $config['success']['en']);
        $this->assertStringContainsString(
            'instruction-en-',
            (string) $config['instruction']['en'],
            'Instruction clips must survive a success-slot upload.',
        );
    }

    public function test_replacing_a_clip_deletes_the_previous_file(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create();

        $this->actingAs($admin)
            ->post(route('shading.builder.voice', $game), [
                'slot' => 'instruction',
                'voice_en' => UploadedFile::fake()->createWithContent(
                    'first.mp3',
                    "\x49\x44\x33\x03\x00\x00\x00\x00\x00\x00",
                ),
            ])
            ->assertOk();

        $firstPath = $game->fresh()->voice_config['instruction']['en'];
        Storage::disk('public')->assertExists($firstPath);

        $this->actingAs($admin)
            ->post(route('shading.builder.voice', $game), [
                'slot' => 'instruction',
                'voice_en' => UploadedFile::fake()->createWithContent(
                    'second.mp3',
                    "\x49\x44\x33\x03\x00\x00\x00\x00\x00\x00",
                ),
            ])
            ->assertOk();

        $secondPath = $game->fresh()->voice_config['instruction']['en'];

        $this->assertNotSame($firstPath, $secondPath);
        Storage::disk('public')->assertExists($secondPath);
        Storage::disk('public')->assertMissing($firstPath);
    }

    public function test_admin_can_clear_voice_per_locale(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create();

        $this->actingAs($admin)
            ->post(route('shading.builder.voice', $game), [
                'slot' => 'instruction',
                'voice_en' => UploadedFile::fake()->createWithContent(
                    'en.mp3',
                    "\x49\x44\x33\x03\x00\x00\x00\x00\x00\x00",
                ),
                'voice_am' => UploadedFile::fake()->createWithContent(
                    'am.mp3',
                    "\x49\x44\x33\x03\x00\x00\x00\x00\x00\x00",
                ),
            ])
            ->assertOk();

        $enPath = $game->fresh()->voice_config['instruction']['en'];

        $cleared = $this->actingAs($admin)
            ->post(route('shading.builder.voice', $game), [
                'slot' => 'instruction',
                'clear_en' => true,
            ]);

        $cleared->assertOk();

        $config = $game->fresh()->voice_config;

        $this->assertNull($config['instruction']['en']);
        $this->assertNotNull($config['instruction']['am']);
        Storage::disk('public')->assertMissing($enPath);
    }

    public function test_voice_upload_requires_a_clip_or_clear_flag(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create();

        $this->actingAs($admin)
            ->postJson(route('shading.builder.voice', $game), [
                'slot' => 'instruction',
            ])
            ->assertUnprocessable();
    }

    public function test_non_admin_cannot_upload_voice(): void
    {
        Storage::fake('public');

        $user = User::factory()->create([
            'is_admin' => false,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create();

        $this->actingAs($user)
            ->post(route('shading.builder.voice', $game), [
                'slot' => 'instruction',
                'voice_en' => UploadedFile::fake()->createWithContent(
                    'en.mp3',
                    "\x49\x44\x33\x03\x00\x00\x00\x00\x00\x00",
                ),
            ])
            ->assertForbidden();
    }

    public function test_voice_is_rejected_for_non_shading_games(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->matching()->create();

        $this->actingAs($admin)
            ->postJson(route('shading.builder.voice', $game), [
                'slot' => 'instruction',
                'voice_en' => UploadedFile::fake()->createWithContent(
                    'en.mp3',
                    "\x49\x44\x33\x03\x00\x00\x00\x00\x00\x00",
                ),
            ])
            ->assertUnprocessable();
    }

    public function test_builder_payload_includes_resolved_voice_urls(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create([
            'voice_config' => [
                'instruction' => ['en' => 'shading/voice/instruction-en.mp3', 'am' => null],
                'success' => ['en' => null, 'am' => 'shading/voice/success-am.mp3'],
            ],
        ]);

        $this->actingAs($admin)
            ->get(route('shading.builder.edit', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('game-builder/shading/edit')
                ->where('game.voice.instruction.en', Storage::disk('public')->url('shading/voice/instruction-en.mp3'))
                ->where('game.voice.instruction.am', null)
                ->where('game.voice.success.am', Storage::disk('public')->url('shading/voice/success-am.mp3'))
            );
    }

    public function test_shading_api_play_payload_includes_game_voice(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('shading/voice/instruction-en.mp3', 'audio');
        Storage::disk('public')->put('shading/voice/success-en.mp3', 'audio');

        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::factory()->shading()->create([
            'status' => GameStatus::Active,
            'voice_config' => [
                'instruction' => ['en' => 'shading/voice/instruction-en.mp3', 'am' => null],
                'success' => ['en' => 'shading/voice/success-en.mp3', 'am' => null],
            ],
        ]);
        $version = GameVersion::factory()->forGame($game)->published()->create();

        Storage::disk((string) config('shading.disk', 'public'))
            ->put($version->preview_artwork_path, 'artwork');
        Storage::disk((string) config('shading.disk', 'public'))
            ->put($version->mask_path, 'mask');

        Sanctum::actingAs($user);

        $this->getJson('/api/games/'.$game->routePath)
            ->assertOk()
            ->assertJsonPath('game.engine', GameEngine::Shading->value)
            ->assertJsonPath(
                'game.voice.instruction.en',
                Storage::disk('public')->url('shading/voice/instruction-en.mp3'),
            )
            ->assertJsonPath(
                'game.voice.success.en',
                Storage::disk('public')->url('shading/voice/success-en.mp3'),
            );
    }
}
