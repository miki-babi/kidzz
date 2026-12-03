<?php

namespace Tests\Feature\Tracing;

use App\Enums\GameVersionState;
use App\Models\Game;
use App\Models\GameVersion;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TracingBuilderTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_open_tracing_builder(): void
    {
        $admin = User::factory()->create([
            'is_admin' => true,
            'onboarded' => true,
        ]);
        $game = Game::factory()->tracing()->create();

        $this->actingAs($admin)
            ->get(route('tracing.builder.edit', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('game-builder/tracing/edit')
                ->where('game.routePath', $game->routePath)
                ->where('draft.version', 1)
                ->has('draft.rounds')
            );

        $this->assertDatabaseHas('game_versions', [
            'game_id' => $game->id,
            'version' => 1,
            'state' => GameVersionState::Draft->value,
        ]);
    }

    public function test_non_admin_cannot_open_tracing_builder(): void
    {
        $user = User::factory()->create([
            'is_admin' => false,
            'onboarded' => true,
        ]);
        $game = Game::factory()->tracing()->create();

        $this->actingAs($user)
            ->get(route('tracing.builder.edit', $game))
            ->assertForbidden();
    }

    public function test_admin_can_upload_round_artwork_and_save_draft(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'onboarded' => true,
        ]);
        $game = Game::factory()->tracing()->create();

        $this->actingAs($admin)
            ->get(route('tracing.builder.edit', $game))
            ->assertOk();

        $artwork = $this->makePngUpload(640, 480);

        $upload = $this->actingAs($admin)
            ->post(route('tracing.builder.artwork', $game), [
                'round_id' => 'round_alpha',
                'artwork' => $artwork,
            ]);

        $upload->assertOk()
            ->assertJsonPath('roundId', 'round_alpha')
            ->assertJsonPath('draft.rounds.0.id', 'round_alpha');

        $revision = (int) $upload->json('draft.revision');

        $save = $this->actingAs($admin)
            ->post(route('tracing.builder.draft', $game), [
                'payload' => json_encode([
                    'revision' => $revision,
                    'settings' => ['hitRadius' => 12],
                    'rounds' => [
                        [
                            'id' => 'round_alpha',
                            'label' => 'CAT',
                            'sortOrder' => 0,
                            'strokes' => [
                                [
                                    'id' => 'stroke_1',
                                    'width' => 14,
                                    'waypoints' => [
                                        ['x' => 10, 'y' => 10],
                                        ['x' => 40, 'y' => 40],
                                        ['x' => 70, 'y' => 20],
                                    ],
                                ],
                            ],
                        ],
                    ],
                ], JSON_THROW_ON_ERROR),
            ]);

        $save->assertOk()
            ->assertJsonPath('draft.rounds.0.label', 'CAT')
            ->assertJsonPath('draft.rounds.0.strokes.0.id', 'stroke_1');

        $draft = GameVersion::query()
            ->where('game_id', $game->id)
            ->draft()
            ->firstOrFail();

        $this->assertSame('CAT', $draft->editor_state['rounds'][0]['label']);
        $this->assertNotNull($draft->editor_state['rounds'][0]['previewArtworkPath']);
    }

    public function test_admin_can_upload_round_voice_and_draft_save_preserves_it(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'onboarded' => true,
        ]);
        $game = Game::factory()->tracing()->create();

        $this->actingAs($admin)
            ->get(route('tracing.builder.edit', $game))
            ->assertOk();

        $upload = $this->actingAs($admin)
            ->post(route('tracing.builder.voice', $game), [
                'round_id' => 'round_alpha',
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
            ->assertJsonPath('roundId', 'round_alpha')
            ->assertJsonPath('draft.rounds.0.id', 'round_alpha');

        $this->assertNotNull($upload->json('draft.rounds.0.voice.en'));
        $this->assertNotNull($upload->json('draft.rounds.0.voice.am'));

        $draft = GameVersion::query()
            ->where('game_id', $game->id)
            ->draft()
            ->firstOrFail();

        $voice = $draft->editor_state['rounds'][0]['voice'];

        $this->assertIsArray($voice);
        $this->assertStringContainsString('rounds/round_alpha/voice-en-', (string) $voice['en']);
        $this->assertStringContainsString('rounds/round_alpha/voice-am-', (string) $voice['am']);
        Storage::disk('public')->assertExists($voice['en']);
        Storage::disk('public')->assertExists($voice['am']);

        $save = $this->actingAs($admin)
            ->post(route('tracing.builder.draft', $game), [
                'payload' => json_encode([
                    'revision' => $draft->revision,
                    'settings' => ['hitRadius' => 12],
                    'rounds' => [
                        [
                            'id' => 'round_alpha',
                            'label' => 'CAT',
                            'sortOrder' => 0,
                            'strokes' => [
                                [
                                    'id' => 'stroke_1',
                                    'width' => 14,
                                    'waypoints' => [
                                        ['x' => 10, 'y' => 10],
                                        ['x' => 40, 'y' => 40],
                                    ],
                                ],
                            ],
                        ],
                    ],
                ], JSON_THROW_ON_ERROR),
            ]);

        $save->assertOk();

        $this->assertSame(
            $voice,
            $draft->fresh()->editor_state['rounds'][0]['voice'],
        );
    }

    public function test_draft_save_rejects_revision_conflict(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'onboarded' => true,
        ]);
        $game = Game::factory()->tracing()->create();

        $this->actingAs($admin)
            ->get(route('tracing.builder.edit', $game))
            ->assertOk();

        $this->actingAs($admin)
            ->postJson(route('tracing.builder.draft', $game), [
                'payload' => json_encode([
                    'revision' => 999,
                    'settings' => ['hitRadius' => 12],
                    'rounds' => [
                        [
                            'id' => 'round_one',
                            'label' => 'One',
                            'sortOrder' => 0,
                            'strokes' => [],
                        ],
                    ],
                ], JSON_THROW_ON_ERROR),
            ])
            ->assertStatus(409);
    }

    private function makePngUpload(int $width, int $height): UploadedFile
    {
        $image = imagecreatetruecolor($width, $height);
        $white = imagecolorallocate($image, 255, 255, 255);
        imagefilledrectangle($image, 0, 0, $width, $height, $white);
        $path = tempnam(sys_get_temp_dir(), 'trace-png-');
        imagepng($image, $path);
        imagedestroy($image);

        return new UploadedFile($path, 'word.png', 'image/png', null, true);
    }

    public function test_admin_can_clear_round_voice_per_locale(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'onboarded' => true,
        ]);
        $game = Game::factory()->tracing()->create();

        $upload = $this->actingAs($admin)
            ->post(route('tracing.builder.voice', $game), [
                'round_id' => 'round_alpha',
                'voice_en' => UploadedFile::fake()->createWithContent(
                    'en.mp3',
                    'ID3      ',
                ),
                'voice_am' => UploadedFile::fake()->createWithContent(
                    'am.mp3',
                    'ID3      ',
                ),
            ]);
        $upload->assertOk();

        $clear = $this->actingAs($admin)
            ->post(route('tracing.builder.voice', $game), [
                'round_id' => 'round_alpha',
                'clear_en' => true,
            ]);

        $clear->assertOk();

        $draft = GameVersion::query()
            ->where('game_id', $game->id)
            ->draft()
            ->firstOrFail();

        $voice = $draft->editor_state['rounds'][0]['voice'];

        $this->assertNull($voice['en']);
        $this->assertNotNull($voice['am'], 'Amharic clip must survive clearing English.');
    }

    public function test_clearing_voice_removes_unreferenced_file_from_disk(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'onboarded' => true,
        ]);
        $game = Game::factory()->tracing()->create();

        $this->actingAs($admin)
            ->post(route('tracing.builder.voice', $game), [
                'round_id' => 'round_alpha',
                'voice_en' => UploadedFile::fake()->createWithContent(
                    'en.mp3',
                    'ID3      ',
                ),
            ])
            ->assertOk();

        $draft = GameVersion::query()
            ->where('game_id', $game->id)
            ->draft()
            ->firstOrFail();
        $enPath = $draft->editor_state['rounds'][0]['voice']['en'];
        Storage::disk('public')->assertExists($enPath);

        $this->actingAs($admin)
            ->post(route('tracing.builder.voice', $game), [
                'round_id' => 'round_alpha',
                'clear_en' => true,
            ])
            ->assertOk();

        Storage::disk('public')->assertMissing($enPath);
    }

    public function test_voice_endpoint_rejects_empty_payload(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'onboarded' => true,
        ]);
        $game = Game::factory()->tracing()->create();

        $this->actingAs($admin)
            ->post(route('tracing.builder.voice', $game), [
                'round_id' => 'round_alpha',
            ])
            ->assertSessionHasErrors(['voice_en']);
    }
}
