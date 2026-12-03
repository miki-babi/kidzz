<?php

namespace Tests\Feature\Tracing;

use App\Actions\Games\Tracing\PublishTracingVersion;
use App\Enums\GameVersionState;
use App\Models\Game;
use App\Models\GameVersion;
use App\Models\User;
use App\Support\TracingConfigPresenter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class TracingPublishingTest extends TestCase
{
    use RefreshDatabase;

    public function test_publishing_creates_immutable_definition_and_new_draft(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('tracing/preview/cat.webp', 'fake-image');

        $creator = User::factory()->create(['is_admin' => true]);
        $game = Game::factory()->tracing()->create();

        GameVersion::factory()->forGame($game)->draft()->create([
            'version' => 1,
            'revision' => 3,
            'editor_state' => [
                'rounds' => [
                    [
                        'id' => 'cat',
                        'label' => 'CAT',
                        'sortOrder' => 0,
                        'originalArtworkPath' => 'tracing/preview/cat.webp',
                        'previewArtworkPath' => 'tracing/preview/cat.webp',
                        'thumbnailPath' => 'tracing/preview/cat.webp',
                        'width' => 800,
                        'height' => 400,
                        'strokes' => [
                            [
                                'id' => 's1',
                                'width' => 14,
                                'waypoints' => [
                                    ['x' => 10, 'y' => 20],
                                    ['x' => 40, 'y' => 50],
                                ],
                            ],
                        ],
                    ],
                ],
                'settings' => ['hitRadius' => 12],
            ],
            'settings' => ['hitRadius' => 12],
        ]);

        $published = app(PublishTracingVersion::class)->handle($game, $creator);

        $this->assertSame(GameVersionState::Published, $published->state);
        $this->assertSame('CAT', $published->definition_json['rounds'][0]['label']);
        $this->assertSame(
            'tracing/preview/cat.webp',
            $published->definition_json['rounds'][0]['artworkPath'],
        );
        $this->assertDatabaseHas('game_versions', [
            'game_id' => $game->id,
            'version' => 2,
            'state' => GameVersionState::Draft->value,
        ]);
    }

    public function test_publishing_carries_round_voice_into_play_payload(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('tracing/preview/cat.webp', 'fake-image');
        Storage::disk('public')->put('tracing/voice/en.mp3', 'audio');
        Storage::disk('public')->put('tracing/voice/am.mp3', 'audio');

        $creator = User::factory()->create(['is_admin' => true]);
        $game = Game::factory()->tracing()->create();

        GameVersion::factory()->forGame($game)->draft()->create([
            'version' => 1,
            'revision' => 3,
            'editor_state' => [
                'rounds' => [
                    [
                        'id' => 'cat',
                        'label' => 'CAT',
                        'sortOrder' => 0,
                        'voice' => [
                            'en' => 'tracing/voice/en.mp3',
                            'am' => 'tracing/voice/am.mp3',
                        ],
                        'originalArtworkPath' => 'tracing/preview/cat.webp',
                        'previewArtworkPath' => 'tracing/preview/cat.webp',
                        'thumbnailPath' => 'tracing/preview/cat.webp',
                        'width' => 800,
                        'height' => 400,
                        'strokes' => [
                            [
                                'id' => 's1',
                                'width' => 14,
                                'waypoints' => [
                                    ['x' => 10, 'y' => 20],
                                    ['x' => 40, 'y' => 50],
                                ],
                            ],
                        ],
                    ],
                    [
                        'id' => 'dog',
                        'label' => 'DOG',
                        'sortOrder' => 1,
                        'originalArtworkPath' => 'tracing/preview/cat.webp',
                        'previewArtworkPath' => 'tracing/preview/cat.webp',
                        'thumbnailPath' => 'tracing/preview/cat.webp',
                        'width' => 800,
                        'height' => 400,
                        'strokes' => [
                            [
                                'id' => 's1',
                                'width' => 14,
                                'waypoints' => [
                                    ['x' => 10, 'y' => 20],
                                    ['x' => 40, 'y' => 50],
                                ],
                            ],
                        ],
                    ],
                ],
                'settings' => ['hitRadius' => 12],
            ],
            'settings' => ['hitRadius' => 12],
        ]);

        $published = app(PublishTracingVersion::class)->handle($game, $creator);

        $this->assertSame(
            'tracing/voice/en.mp3',
            $published->definition_json['rounds'][0]['voice']['en'],
        );
        $this->assertSame(
            'tracing/voice/am.mp3',
            $published->definition_json['rounds'][0]['voice']['am'],
        );

        $payload = TracingConfigPresenter::toPlayPayload($published);

        $this->assertNotNull($payload);
        $this->assertStringContainsString(
            'tracing/voice/en.mp3',
            (string) $payload['rounds'][0]['voice']['en'],
        );
        $this->assertStringContainsString(
            'tracing/voice/am.mp3',
            (string) $payload['rounds'][0]['voice']['am'],
        );
        $this->assertSame(
            ['en' => null, 'am' => null],
            $payload['rounds'][1]['voice'],
        );
    }

    public function test_publishing_requires_complete_rounds(): void
    {
        Storage::fake('public');

        $creator = User::factory()->create(['is_admin' => true]);
        $game = Game::factory()->tracing()->create();

        GameVersion::factory()->forGame($game)->draft()->create([
            'editor_state' => [
                'rounds' => [],
                'settings' => ['hitRadius' => 12],
            ],
            'settings' => ['hitRadius' => 12],
        ]);

        $this->expectException(ValidationException::class);

        app(PublishTracingVersion::class)->handle($game, $creator);
    }
}
