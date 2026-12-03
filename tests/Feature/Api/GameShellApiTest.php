<?php

namespace Tests\Feature\Api;

use App\Enums\GameEngine;
use App\Enums\GameStatus;
use App\Enums\GameVersionState;
use App\Models\Game;
use App\Models\GameVersion;
use App\Models\ParentalControl;
use App\Models\User;
use App\Support\GamePlayPayload;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class GameShellApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_returns_expected_api_shape(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
            'category' => 'matching',
            'hints' => ['Look carefully'],
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/games')
            ->assertOk()
            ->assertJsonStructure([
                'games',
                'hasActiveAccount',
                'recommendedCategory',
                'demoPrice',
                'queueProgress',
                'play_access',
                'audio' => [
                    'background_music' => ['url'],
                    'encouragement' => [
                        'correct',
                        'wrong',
                    ],
                ],
                'sensory_sensitivity',
                'gender',
                'age',
            ])
            ->assertJsonPath('games.0.routePath', $game->routePath)
            ->assertJsonPath('games.0.has_hints', true)
            ->assertJsonPath('games.0.engine', 'matching')
            ->assertJsonPath('hasActiveAccount', false)
            ->assertJsonPath('play_access.allowed', true)
            ->assertJsonPath('audio.background_music.url', null)
            ->assertJsonPath('audio.encouragement.correct', [])
            ->assertJsonPath('audio.encouragement.wrong', [])
            ->assertJsonPath('sensory_sensitivity', null)
            ->assertJsonPath('gender', null)
            ->assertJsonPath('age', null);
    }

    public function test_matching_play_payload_returns_expected_api_shape(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
            'category' => 'matching',
            'matching_config' => [
                'instruction' => 'Drag the matching color',
                'skill' => 'matching',
                'rounds' => [
                    [
                        'center' => [
                            'label' => 'Red',
                            'type' => 'color',
                            'color' => '#ef4444',
                        ],
                        'choices' => [
                            [
                                'key' => 'red',
                                'label' => 'Red',
                                'type' => 'color',
                                'color' => '#ef4444',
                            ],
                            [
                                'key' => 'blue',
                                'label' => 'Blue',
                                'type' => 'color',
                                'color' => '#3b82f6',
                            ],
                        ],
                        'correct_key' => 'red',
                    ],
                ],
            ],
        ]);

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/games/'.$game->routePath);

        $response
            ->assertOk()
            ->assertJsonPath('game.engine', 'matching')
            ->assertJsonPath('game.matching.instruction', 'Drag the matching color')
            ->assertJsonPath('game.matching.rounds.0.correct_key', 'red')
            ->assertJsonPath('game.emotions', null)
            ->assertJsonPath('game.shading', null)
            ->assertJsonPath('game.tracing', null)
            ->assertJsonPath('game.story', null)
            ->assertJsonStructure(['game' => ['voice' => ['instruction', 'success', 'prompts']]]);
    }

    public function test_emotions_play_payload_matches_shared_builder(): void
    {
        Storage::fake('public');
        $happyPath = 'games/emotions/happy.png';
        $sadPath = 'games/emotions/sad.png';
        Storage::disk('public')->put($happyPath, 'fake-image');
        Storage::disk('public')->put($sadPath, 'fake-image');

        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Find The Feeling',
            'routePath' => 'emotions',
            'engine' => GameEngine::Emotions,
            'status' => GameStatus::Active,
            'emotions_config' => [
                'instruction' => 'Tap the correct face',
                'skill' => 'communication',
                'rounds' => [
                    [
                        'instruction' => 'Tap the happy face',
                        'choices' => [
                            [
                                'key' => 'happy',
                                'label' => 'Happy',
                                'asset' => $happyPath,
                            ],
                            [
                                'key' => 'sad',
                                'label' => 'Sad',
                                'asset' => $sadPath,
                            ],
                        ],
                        'correct_key' => 'happy',
                    ],
                ],
            ],
        ]);

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/games/'.$game->routePath);

        $response
            ->assertOk()
            ->assertJsonPath('game.engine', 'emotions')
            ->assertJsonPath('game.emotions.rounds.0.correct_key', 'happy')
            ->assertJsonPath('game.matching', null);

        $this->assertEquals(
            json_decode(json_encode(GamePlayPayload::build($game->fresh(), $user)), true),
            $response->json('game'),
        );
    }

    public function test_story_play_payload_matches_shared_builder(): void
    {
        Storage::fake('public');
        $illustrationPath = 'games/story/bathroom.png';
        $voiceEnPath = 'games/voice/page-1-en.mp3';
        $voiceAmPath = 'games/voice/page-1-am.mp3';
        Storage::disk('public')->put($illustrationPath, 'fake-image');
        Storage::disk('public')->put($voiceEnPath, 'fake-audio');
        Storage::disk('public')->put($voiceAmPath, 'fake-audio');

        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Potty Story',
            'routePath' => 'potty-story',
            'engine' => GameEngine::Story,
            'status' => GameStatus::Active,
            'category' => 'Language',
            'story_config' => [
                'pages' => [
                    [
                        'illustration' => $illustrationPath,
                        'text' => [
                            'en' => 'Everybody uses the bathroom every single day.',
                            'am' => 'ሁሉም ሰው በየቀኑ መጸዳጃ ቤት ይጠቀማል።',
                        ],
                        'voice' => [
                            'en' => $voiceEnPath,
                            'am' => $voiceAmPath,
                        ],
                    ],
                ],
            ],
        ]);

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/games/'.$game->routePath);

        $response
            ->assertOk()
            ->assertJsonPath('game.engine', 'story')
            ->assertJsonPath(
                'game.story.pages.0.illustration_url',
                Storage::disk('public')->url($illustrationPath),
            )
            ->assertJsonPath(
                'game.story.pages.0.text.en',
                'Everybody uses the bathroom every single day.',
            )
            ->assertJsonPath(
                'game.story.pages.0.voice.en',
                Storage::disk('public')->url($voiceEnPath),
            )
            ->assertJsonPath('game.matching', null)
            ->assertJsonPath('game.emotions', null)
            ->assertJsonPath('game.shading', null)
            ->assertJsonPath('game.tracing', null);

        $this->assertEquals(
            json_decode(json_encode(GamePlayPayload::build($game->fresh(), $user)), true),
            $response->json('game'),
        );
    }

    public function test_speech_play_payload_matches_shared_builder(): void
    {
        Storage::fake('public');
        $imagePath = 'games/speech/ball.png';
        $voiceEnPath = 'games/voice/ball-en.mp3';
        Storage::disk('public')->put($imagePath, 'fake-image');
        Storage::disk('public')->put($voiceEnPath, 'fake-audio');

        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Say the Word',
            'routePath' => 'say-the-word-api',
            'engine' => GameEngine::Speech,
            'status' => GameStatus::Active,
            'category' => 'Language',
            'speech_config' => [
                'instruction' => 'Listen, then say the word',
                'skill' => 'communication',
                'rounds' => [
                    [
                        'label' => 'Ball',
                        'intended_text' => 'ball',
                        'language' => 'eng',
                        'image' => $imagePath,
                        'voice' => [
                            'en' => $voiceEnPath,
                        ],
                    ],
                ],
            ],
        ]);

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/games/'.$game->routePath);

        $response
            ->assertOk()
            ->assertJsonPath('game.engine', 'speech')
            ->assertJsonPath('game.speech.rounds.0.intended_text', 'ball')
            ->assertJsonPath(
                'game.speech.rounds.0.image_url',
                Storage::disk('public')->url($imagePath),
            )
            ->assertJsonPath(
                'game.speech.rounds.0.voice.en',
                Storage::disk('public')->url($voiceEnPath),
            )
            ->assertJsonPath('game.matching', null)
            ->assertJsonPath('game.emotions', null)
            ->assertJsonPath('game.story', null);

        $this->assertEquals(
            json_decode(json_encode(GamePlayPayload::build($game->fresh(), $user)), true),
            $response->json('game'),
        );
    }

    public function test_speech_game_is_included_in_the_api_catalog(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::factory()->speech()->create([
            'name' => 'Say the Word',
            'routePath' => 'say-the-word-api-catalog',
            'status' => GameStatus::Active,
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/games')
            ->assertOk()
            ->assertJsonPath('games.0.routePath', $game->routePath)
            ->assertJsonPath('games.0.engine', 'speech');
    }

    public function test_tracing_play_payload_matches_shared_builder(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('tracing/a.webp', 'image');

        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Trace Letters',
            'routePath' => 'trace-english',
            'engine' => GameEngine::Tracing,
            'status' => GameStatus::Active,
            'hints' => ['Follow the dots'],
        ]);

        GameVersion::query()->create([
            'game_id' => $game->id,
            'version' => 1,
            'state' => GameVersionState::Published,
            'revision' => 1,
            'settings' => ['hitRadius' => 12],
            'editor_state' => ['rounds' => [], 'settings' => ['hitRadius' => 12]],
            'definition_json' => [
                'version' => 1,
                'settings' => ['hitRadius' => 12],
                'rounds' => [
                    [
                        'id' => 'A',
                        'label' => 'A',
                        'artworkPath' => 'tracing/a.webp',
                        'width' => 512,
                        'height' => 512,
                        'viewBox' => [0, 0, 100, 100],
                        'strokes' => [
                            [
                                'id' => 'a1',
                                'width' => 14,
                                'waypoints' => [
                                    ['x' => 50, 'y' => 18],
                                    ['x' => 22, 'y' => 82],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
            'published_at' => now(),
        ]);

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/games/'.$game->routePath);

        $response
            ->assertOk()
            ->assertJsonPath('game.engine', 'tracing')
            ->assertJsonPath('game.tracing.rounds.0.label', 'A')
            ->assertJsonPath('game.matching', null)
            ->assertJsonPath('game.emotions', null);

        $this->assertEquals(
            json_decode(json_encode(GamePlayPayload::build($game->fresh(), $user)), true),
            $response->json('game'),
        );
    }

    public function test_shading_play_payload_and_attempt_flow(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::factory()->shading()->active()->create();
        $version = GameVersion::factory()->forGame($game)->published()->create();

        Storage::disk((string) config('shading.disk', 'public'))
            ->put($version->preview_artwork_path, 'artwork');
        Storage::disk((string) config('shading.disk', 'public'))
            ->put($version->mask_path, 'mask');

        Sanctum::actingAs($user);

        $show = $this->getJson('/api/games/'.$game->routePath);
        $show
            ->assertOk()
            ->assertJsonPath('game.engine', 'shading')
            ->assertJsonPath('game.shading.gameVersionId', $version->id)
            ->assertJsonPath('game.matching', null);

        $this->assertEquals(
            json_decode(json_encode(GamePlayPayload::build($game->fresh(), $user)), true),
            $show->json('game'),
        );

        $attemptResponse = $this->postJson('/api/games/'.$game->routePath.'/shading-attempts');
        $attemptResponse
            ->assertOk()
            ->assertJsonStructure([
                'attempt' => ['id', 'gameVersionId', 'status', 'startedAt'],
            ])
            ->assertJsonPath('attempt.gameVersionId', $version->id)
            ->assertJsonPath('attempt.status', 'in_progress');

        $attemptId = $attemptResponse->json('attempt.id');

        $this->patchJson('/api/games/'.$game->routePath.'/shading-attempts/'.$attemptId.'/abandon')
            ->assertOk()
            ->assertJsonPath('attempt.id', $attemptId)
            ->assertJsonPath('attempt.status', 'abandoned');
    }

    public function test_store_result_returns_next_game_route_json(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
            'matching_config' => [
                'instruction' => 'Drag',
                'skill' => 'matching',
                'rounds' => [
                    [
                        'center' => ['label' => 'Red', 'type' => 'color', 'color' => '#ef4444'],
                        'choices' => [
                            ['key' => 'red', 'label' => 'Red', 'type' => 'color', 'color' => '#ef4444'],
                            ['key' => 'blue', 'label' => 'Blue', 'type' => 'color', 'color' => '#3b82f6'],
                        ],
                        'correct_key' => 'red',
                    ],
                ],
            ],
        ]);

        Sanctum::actingAs($user);

        $this->postJson('/api/games/'.$game->routePath.'/result', [
            'score' => 90,
            'duration' => 12,
            'hint_count' => 0,
            'retry_count' => 0,
        ])
            ->assertOk()
            ->assertJsonStructure(['next_game_route']);
    }

    public function test_hint_used_endpoint_returns_no_content(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
        ]);

        Sanctum::actingAs($user);

        $this->postJson('/api/games/'.$game->routePath.'/hint-used')
            ->assertNoContent();

        $this->assertDatabaseHas('game_scores', [
            'user_id' => $user->id,
            'game_id' => $game->id,
            'hint_used' => true,
        ]);
    }

    public function test_non_onboarded_user_receives_json_forbidden(): void
    {
        $user = User::factory()->create(['onboarded' => false]);
        Sanctum::actingAs($user);

        $this->getJson('/api/games')
            ->assertForbidden()
            ->assertJsonPath('message', 'Onboarding is required before accessing this resource.');
    }

    public function test_play_access_blocked_returns_json_forbidden(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-07-13 10:00:00', 'UTC'));

        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
        ]);

        ParentalControl::factory()
            ->withSchedule('16:00', '19:00')
            ->create([
                'user_id' => $user->id,
                'timezone' => 'UTC',
            ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/games/'.$game->routePath)
            ->assertForbidden()
            ->assertJsonPath('play_access.allowed', false)
            ->assertJsonPath('play_access.reason', 'outside_schedule');

        Carbon::setTestNow();
    }

    public function test_unauthenticated_game_show_returns_401(): void
    {
        $game = Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
        ]);

        $this->getJson('/api/games/'.$game->routePath)->assertUnauthorized();
    }
}
