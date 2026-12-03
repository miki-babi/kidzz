<?php

namespace Tests\Feature;

use App\Enums\GameEngine;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\User;
use App\Support\GamePlayPayload;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SpeechGameTest extends TestCase
{
    use RefreshDatabase;

    public function test_speech_game_is_not_playable_on_web(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::factory()->speech()->create([
            'name' => 'Say the Word',
            'routePath' => 'say-the-word',
            'status' => GameStatus::Active,
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertNotFound();
    }

    public function test_speech_game_is_hidden_from_the_web_catalog(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $webGame = Game::factory()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors-speech-web',
            'status' => GameStatus::Active,
        ]);
        Game::factory()->speech()->create([
            'name' => 'Say the Word',
            'routePath' => 'say-the-word',
            'status' => GameStatus::Active,
        ]);

        $this->actingAs($user)
            ->get(route('games'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games')
                ->has('games', 1)
                ->where('games.0.routePath', $webGame->routePath)
            );
    }

    public function test_speech_game_is_hidden_from_the_dashboard_catalog(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $webGame = Game::factory()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors-dashboard',
            'status' => GameStatus::Active,
        ]);
        Game::factory()->speech()->create([
            'name' => 'Say the Word',
            'routePath' => 'say-the-word',
            'status' => GameStatus::Active,
        ]);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->has('games', 1)
                ->where('games.0.routePath', $webGame->routePath)
            );
    }

    public function test_speech_game_result_cannot_be_stored_on_web(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::factory()->speech()->create([
            'name' => 'Say the Word',
            'routePath' => 'say-the-word-result',
            'status' => GameStatus::Active,
        ]);

        $this->actingAs($user)
            ->from(route('games'))
            ->post(route('games.result.store', $game), [
                'score' => 100,
                'duration' => 18,
                'hint_count' => 0,
                'retry_count' => 1,
            ])
            ->assertNotFound();
    }

    public function test_speech_play_payload_includes_rounds_for_mobile(): void
    {
        Storage::fake('public');

        $imagePath = 'games/speech/ball.png';
        $voiceEn = 'games/voice/ball-en.mp3';
        Storage::disk('public')->put($imagePath, 'fake-image');
        Storage::disk('public')->put($voiceEn, 'fake-audio');

        $game = Game::factory()->speech()->create([
            'name' => 'Say the Word',
            'routePath' => 'say-the-word',
            'status' => GameStatus::Active,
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
                            'en' => $voiceEn,
                        ],
                    ],
                ],
            ],
        ]);

        $payload = GamePlayPayload::build($game);

        $this->assertSame('speech', $payload['engine']);
        $this->assertSame('Listen, then say the word', $payload['speech']['instruction']);
        $this->assertSame('communication', $payload['speech']['skill']);
        $this->assertSame('Ball', $payload['speech']['rounds'][0]['label']);
        $this->assertSame('ball', $payload['speech']['rounds'][0]['intended_text']);
        $this->assertSame('eng', $payload['speech']['rounds'][0]['language']);
        $this->assertSame(
            Storage::disk('public')->url($imagePath),
            $payload['speech']['rounds'][0]['image_url'],
        );
        $this->assertSame(
            Storage::disk('public')->url($voiceEn),
            $payload['speech']['rounds'][0]['voice']['en'],
        );
        $this->assertNull($payload['speech']['rounds'][0]['voice']['am']);
        $this->assertNull($payload['matching']);
        $this->assertNull($payload['emotions']);
    }

    public function test_speech_config_without_rounds_returns_null_payload(): void
    {
        $game = Game::factory()->speech()->create([
            'routePath' => 'empty-speech',
            'speech_config' => [
                'instruction' => 'Listen, then say the word',
                'skill' => 'communication',
            ],
        ]);

        $payload = GamePlayPayload::build($game);

        $this->assertSame(GameEngine::Speech->value, $payload['engine']);
        $this->assertNull($payload['speech']);
    }

    public function test_speech_round_without_intended_text_is_skipped(): void
    {
        $game = Game::factory()->speech()->create([
            'routePath' => 'say-the-word-skip',
            'speech_config' => [
                'instruction' => 'Listen, then say the word',
                'skill' => 'communication',
                'rounds' => [
                    [
                        'label' => 'Ball',
                        'intended_text' => '',
                        'language' => 'eng',
                    ],
                ],
            ],
        ]);

        $payload = GamePlayPayload::build($game);

        $this->assertSame(GameEngine::Speech->value, $payload['engine']);
        $this->assertNull($payload['speech']);
    }
}
