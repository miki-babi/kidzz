<?php

namespace Tests\Feature\Shading;

use App\Models\Game;
use App\Models\GameRegion;
use App\Models\GameVersion;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ShadingDraftSaveTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_save_draft_with_json_payload_and_mask(): void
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
            'width' => 8,
            'height' => 8,
            'original_artwork_path' => 'shading/13/v1/original.png',
            'preview_artwork_path' => 'shading/13/v1/preview.png',
            'settings' => [
                'allowUndo' => true,
                'allowEraser' => true,
                'allowHints' => true,
                'palette' => ['#ef4444', '#22c55e'],
                'brushSizes' => [8, 16],
                'defaultBrushSize' => 8,
            ],
            'rewards' => [
                'starThresholds' => [70, 85, 95],
            ],
        ]);

        $mask = $this->makePngUpload(8, 8, '#ff0000');

        $payload = [
            'revision' => 1,
            'editor_state' => [
                'regions' => [
                    [
                        'key' => 'sun',
                        'commands' => [
                            [
                                'type' => 'polygon',
                                'points' => [
                                    ['x' => 1, 'y' => 1],
                                    ['x' => 6, 'y' => 1],
                                    ['x' => 6, 'y' => 6],
                                    ['x' => 1, 'y' => 6],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
            'settings' => $draft->settings,
            'rewards' => $draft->rewards,
            'regions' => [
                [
                    'key' => 'sun',
                    'name' => 'Sun',
                    'mask_color' => '#ff0000',
                    'target_color' => '#f59e0b',
                    'required' => true,
                    'required_coverage' => 0.8,
                    'color_tolerance' => 32,
                    'hint' => null,
                    'points' => 10,
                    'sort_order' => 0,
                    'pixel_count' => 25,
                ],
            ],
        ];

        $response = $this->actingAs($admin)->post(
            route('shading.builder.draft', $game),
            [
                'payload' => json_encode($payload),
                'mask' => $mask,
            ],
            ['Accept' => 'application/json'],
        );

        $response->assertOk()
            ->assertJsonPath('draft.revision', 2)
            ->assertJsonPath('draft.regions.0.key', 'sun')
            ->assertJsonPath('draft.regions.0.pixelCount', 25)
            ->assertJsonPath('draft.editorState.regions.0.key', 'sun')
            ->assertJsonPath('draft.editorState.regions.0.maskColor', '#ff0000')
            ->assertJsonPath('draft.editorState.regions.0.targetColor', '#f59e0b')
            ->assertJsonPath('draft.editorState.regions.0.name', 'Sun')
            ->assertJsonPath('draft.editorState.regions.0.commands.0.type', 'polygon');

        $this->assertDatabaseHas('game_regions', [
            'game_version_id' => $draft->id,
            'key' => 'sun',
            'pixel_count' => 25,
        ]);

        $draft->refresh();
        $this->assertSame(
            ['key', 'commands'],
            array_keys($draft->editor_state['regions'][0] ?? []),
        );
        $this->assertNotNull($draft->mask_path);
        Storage::disk('public')->assertExists($draft->mask_path);
    }

    public function test_builder_payload_merges_region_metadata_into_editor_state(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create([
            'routePath' => 'shade-merge',
        ]);
        $draft = GameVersion::factory()->forGame($game)->draft()->create([
            'version' => 1,
            'revision' => 1,
            'width' => 8,
            'height' => 8,
            'editor_state' => [
                'regions' => [
                    [
                        'key' => 'body',
                        'commands' => [
                            [
                                'type' => 'polygon',
                                'points' => [
                                    ['x' => 1, 'y' => 1],
                                    ['x' => 4, 'y' => 1],
                                    ['x' => 4, 'y' => 4],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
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
            'key' => 'body',
            'name' => 'Body',
            'mask_color' => '#010000',
            'target_color' => '#22c55e',
            'required' => true,
            'required_coverage' => 0.75,
            'color_tolerance' => 28,
            'points' => 12,
            'sort_order' => 0,
        ]);

        $response = $this->actingAs($admin)->get(
            route('shading.builder.edit', $game),
        );

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('game-builder/shading/edit')
            ->where('draft.editorState.regions.0.key', 'body')
            ->where('draft.editorState.regions.0.maskColor', '#010000')
            ->where('draft.editorState.regions.0.targetColor', '#22c55e')
            ->where('draft.editorState.regions.0.name', 'Body')
            ->where('draft.editorState.regions.0.requiredCoverage', 0.75)
            ->has('draft.editorState.regions.0.commands', 1)
        );
    }

    public function test_admin_can_open_the_standalone_draft_preview_page(): void
    {
        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create([
            'name' => 'Standalone Preview',
            'routePath' => 'standalone-preview',
        ]);

        $response = $this->actingAs($admin)->get(
            route('shading.builder.preview', [
                'game' => $game,
                'channel' => 'preview-channel',
            ]),
        );

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('game-builder/shading/preview')
            ->where('gameName', 'Standalone Preview')
            ->where('channel', 'preview-channel')
        );
    }

    public function test_draft_save_rejects_revision_conflicts_with_json(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create([
            'routePath' => 'shade-conflict',
        ]);
        GameVersion::factory()->forGame($game)->draft()->create([
            'revision' => 3,
            'width' => 8,
            'height' => 8,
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

        $payload = [
            'revision' => 1,
            'editor_state' => [
                'regions' => [
                    [
                        'key' => 'sun',
                        'commands' => [
                            [
                                'type' => 'polygon',
                                'points' => [
                                    ['x' => 1, 'y' => 1],
                                    ['x' => 2, 'y' => 1],
                                    ['x' => 2, 'y' => 2],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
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
            'regions' => [
                [
                    'key' => 'sun',
                    'name' => 'Sun',
                    'mask_color' => '#ff0000',
                    'target_color' => '#f59e0b',
                    'required' => true,
                    'required_coverage' => 0.8,
                    'color_tolerance' => 32,
                    'hint' => null,
                    'points' => 10,
                    'sort_order' => 0,
                ],
            ],
        ];

        $response = $this->actingAs($admin)->postJson(
            route('shading.builder.draft', $game),
            [
                'payload' => json_encode($payload),
            ],
        );

        $response->assertStatus(409);
    }

    public function test_draft_save_rejects_palette_with_more_than_four_colors(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create([
            'routePath' => 'shade-palette-max',
        ]);
        GameVersion::factory()->forGame($game)->draft()->create([
            'revision' => 1,
            'width' => 8,
            'height' => 8,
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

        $payload = [
            'revision' => 1,
            'editor_state' => [
                'regions' => [
                    [
                        'key' => 'sun',
                        'commands' => [
                            [
                                'type' => 'polygon',
                                'points' => [
                                    ['x' => 1, 'y' => 1],
                                    ['x' => 2, 'y' => 1],
                                    ['x' => 2, 'y' => 2],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
            'settings' => [
                'allowUndo' => true,
                'allowEraser' => true,
                'allowHints' => true,
                'palette' => [
                    '#ef4444',
                    '#eab308',
                    '#22c55e',
                    '#3b82f6',
                    '#a855f7',
                ],
                'brushSizes' => [8],
                'defaultBrushSize' => 8,
            ],
            'rewards' => [
                'starThresholds' => [70, 85, 95],
            ],
            'regions' => [
                [
                    'key' => 'sun',
                    'name' => 'Sun',
                    'mask_color' => '#ff0000',
                    'target_color' => '#f59e0b',
                    'required' => true,
                    'required_coverage' => 0.8,
                    'color_tolerance' => 32,
                    'hint' => null,
                    'points' => 10,
                    'sort_order' => 0,
                    'pixel_count' => 1,
                ],
            ],
        ];

        $response = $this->actingAs($admin)->post(
            route('shading.builder.draft', $game),
            [
                'payload' => json_encode($payload),
                'mask' => $this->makePngUpload(8, 8, '#ff0000'),
            ],
            ['Accept' => 'application/json'],
        );

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['settings.palette']);
    }

    public function test_draft_save_accepts_palette_with_four_colors(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
            'email_verified_at' => now(),
        ]);
        $game = Game::factory()->shading()->create([
            'routePath' => 'shade-palette-four',
        ]);
        GameVersion::factory()->forGame($game)->draft()->create([
            'revision' => 1,
            'width' => 8,
            'height' => 8,
            'original_artwork_path' => 'shading/14/v1/original.png',
            'preview_artwork_path' => 'shading/14/v1/preview.png',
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

        $payload = [
            'revision' => 1,
            'editor_state' => [
                'regions' => [
                    [
                        'key' => 'sun',
                        'commands' => [
                            [
                                'type' => 'polygon',
                                'points' => [
                                    ['x' => 1, 'y' => 1],
                                    ['x' => 2, 'y' => 1],
                                    ['x' => 2, 'y' => 2],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
            'settings' => [
                'allowUndo' => true,
                'allowEraser' => true,
                'allowHints' => true,
                'palette' => [
                    '#ef4444',
                    '#eab308',
                    '#22c55e',
                    '#3b82f6',
                ],
                'brushSizes' => [8],
                'defaultBrushSize' => 8,
            ],
            'rewards' => [
                'starThresholds' => [70, 85, 95],
            ],
            'regions' => [
                [
                    'key' => 'sun',
                    'name' => 'Sun',
                    'mask_color' => '#ff0000',
                    'target_color' => '#f59e0b',
                    'required' => true,
                    'required_coverage' => 0.8,
                    'color_tolerance' => 32,
                    'hint' => null,
                    'points' => 10,
                    'sort_order' => 0,
                    'pixel_count' => 1,
                ],
            ],
        ];

        $response = $this->actingAs($admin)->post(
            route('shading.builder.draft', $game),
            [
                'payload' => json_encode($payload),
                'mask' => $this->makePngUpload(8, 8, '#ff0000'),
            ],
            ['Accept' => 'application/json'],
        );

        $response->assertOk()
            ->assertJsonPath('draft.settings.palette', [
                '#ef4444',
                '#eab308',
                '#22c55e',
                '#3b82f6',
            ]);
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

        $path = tempnam(sys_get_temp_dir(), 'mask');
        file_put_contents($path, $contents);

        return new UploadedFile($path, 'mask.png', 'image/png', null, true);
    }
}
