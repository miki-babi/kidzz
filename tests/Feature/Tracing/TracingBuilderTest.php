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
}
