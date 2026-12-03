<?php

namespace Tests\Feature\Api;

use App\Contracts\SpeechToText;
use App\Enums\GameEngine;
use App\Enums\GameStatus;
use App\Exceptions\SpeechToTextFailedException;
use App\Models\Game;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Log\Events\MessageLogged;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Mockery\MockInterface;
use Tests\TestCase;

class VoiceVerificationTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_verify_voice(): void
    {
        $game = $this->speechGame();

        $this->post('/api/voice/verify', [
            'audio' => $this->audioFile(),
            'game_id' => $game->id,
            'round_index' => 0,
        ], ['Accept' => 'application/json'])
            ->assertUnauthorized();
    }

    public function test_onboarding_is_required(): void
    {
        $game = $this->speechGame();
        Sanctum::actingAs(User::factory()->create(['onboarded' => false]));

        $this->post('/api/voice/verify', [
            'audio' => $this->audioFile(),
            'game_id' => $game->id,
            'round_index' => 0,
        ], ['Accept' => 'application/json'])
            ->assertForbidden();
    }

    public function test_matching_speech_returns_yes(): void
    {
        Event::fake([MessageLogged::class]);
        Storage::fake('local');
        $this->mockSpeechToText('ሰላም', 'amh');
        $user = User::factory()->create(['onboarded' => true]);
        $game = $this->speechGame([
            [
                'label' => 'Hello',
                'intended_text' => 'ሰላም',
                'language' => 'amh',
            ],
        ]);
        Sanctum::actingAs($user);

        $this->post('/api/voice/verify', [
            'audio' => $this->audioFile(),
            'game_id' => $game->id,
            'round_index' => 0,
            'intended_text' => 'a',
        ], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('match', 'yes')
            ->assertJsonPath('matched', true)
            ->assertJsonPath('heard', 'ሰላም');

        Event::assertDispatched(MessageLogged::class, function (MessageLogged $event) use ($user, $game): bool {
            return $event->level === 'info'
                && $event->message === 'voice.verify started'
                && ($event->context['user_id'] ?? null) === $user->id
                && ($event->context['game_id'] ?? null) === $game->id
                && ($event->context['round_index'] ?? null) === 0
                && ($event->context['language'] ?? null) === 'amh'
                && ! array_key_exists('intended_text', $event->context)
                && array_key_exists('mime', $event->context)
                && array_key_exists('size', $event->context)
                && is_bool($event->context['hasab_token_configured'] ?? null);
        });

        Event::assertDispatched(MessageLogged::class, function (MessageLogged $event) use ($game): bool {
            return $event->level === 'info'
                && $event->message === 'voice.verify succeeded'
                && ($event->context['game_id'] ?? null) === $game->id
                && ($event->context['matched'] ?? null) === true
                && ! array_key_exists('heard', $event->context)
                && ! array_key_exists('intended_text', $event->context);
        });

        Storage::disk('local')->assertDirectoryEmpty('voice-verify');
    }

    public function test_non_matching_speech_returns_no(): void
    {
        Storage::fake('local');
        $this->mockSpeechToText('ball', 'eng');
        Sanctum::actingAs(User::factory()->create(['onboarded' => true]));
        $game = $this->speechGame([
            [
                'label' => 'Apple',
                'intended_text' => 'apple',
                'language' => 'eng',
            ],
        ]);

        $this->post('/api/voice/verify', [
            'audio' => $this->audioFile(),
            'game_id' => $game->id,
            'round_index' => 0,
        ], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('match', 'no')
            ->assertJsonPath('matched', false)
            ->assertJsonPath('heard', 'ball');

        Storage::disk('local')->assertDirectoryEmpty('voice-verify');
    }

    public function test_extra_speech_around_the_intended_phrase_still_matches(): void
    {
        Storage::fake('local');
        $this->mockSpeechToText('ወተር ውሃ', 'amh');
        Sanctum::actingAs(User::factory()->create(['onboarded' => true]));
        $game = $this->speechGame([
            [
                'label' => 'Water',
                'intended_text' => 'ውሃ',
                'language' => 'amh',
            ],
        ]);

        $this->post('/api/voice/verify', [
            'audio' => $this->audioFile(),
            'game_id' => $game->id,
            'round_index' => 0,
        ], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('match', 'yes')
            ->assertJsonPath('matched', true)
            ->assertJsonPath('heard', 'ወተር ውሃ');

        Storage::disk('local')->assertDirectoryEmpty('voice-verify');
    }

    public function test_unknown_game_returns_not_found(): void
    {
        Sanctum::actingAs(User::factory()->create(['onboarded' => true]));

        $this->post('/api/voice/verify', [
            'audio' => $this->audioFile(),
            'game_id' => 999,
            'round_index' => 0,
        ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['game_id']);
    }

    public function test_non_speech_game_cannot_be_verified(): void
    {
        Sanctum::actingAs(User::factory()->create(['onboarded' => true]));
        $game = Game::factory()->create([
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
        ]);

        $this->post('/api/voice/verify', [
            'audio' => $this->audioFile(),
            'game_id' => $game->id,
            'round_index' => 0,
        ], ['Accept' => 'application/json'])
            ->assertNotFound();
    }

    public function test_audio_is_required(): void
    {
        Sanctum::actingAs(User::factory()->create(['onboarded' => true]));
        $game = $this->speechGame();

        $this->post('/api/voice/verify', [
            'game_id' => $game->id,
            'round_index' => 0,
        ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['audio']);
    }

    public function test_hasab_failures_return_bad_gateway(): void
    {
        Event::fake([MessageLogged::class]);
        Storage::fake('local');

        $this->mock(SpeechToText::class, function (MockInterface $mock): void {
            $mock->shouldReceive('transcribe')
                ->once()
                ->andThrow(new SpeechToTextFailedException('Hasab unavailable'));
        });

        Sanctum::actingAs(User::factory()->create(['onboarded' => true]));
        $game = $this->speechGame();

        $this->post('/api/voice/verify', [
            'audio' => $this->audioFile(),
            'game_id' => $game->id,
            'round_index' => 0,
        ], ['Accept' => 'application/json'])
            ->assertStatus(502)
            ->assertJsonPath('message', 'Voice verification is temporarily unavailable.');

        Event::assertDispatched(MessageLogged::class, function (MessageLogged $event): bool {
            return $event->level === 'error'
                && $event->message === 'voice.verify failed'
                && ($event->context['reason'] ?? null) === 'Hasab unavailable';
        });

        Storage::disk('local')->assertDirectoryEmpty('voice-verify');
    }

    /**
     * @param  list<array<string, mixed>>|null  $rounds
     */
    private function speechGame(?array $rounds = null): Game
    {
        return Game::factory()->speech()->create([
            'name' => 'Say the Word',
            'routePath' => 'say-the-word-'.fake()->unique()->numerify('###'),
            'status' => GameStatus::Active,
            'speech_config' => [
                'instruction' => 'Listen, then say the word',
                'skill' => 'communication',
                'rounds' => $rounds ?? [
                    [
                        'label' => 'Hello',
                        'intended_text' => 'ሰላም',
                        'language' => 'amh',
                    ],
                ],
            ],
        ]);
    }

    private function mockSpeechToText(string $heard, string $language): void
    {
        $this->mock(SpeechToText::class, function (MockInterface $mock) use ($heard, $language): void {
            $mock->shouldReceive('transcribe')
                ->once()
                ->withArgs(fn (string $path, string $receivedLanguage): bool => $receivedLanguage === $language && $path !== '')
                ->andReturn($heard);
        });
    }

    private function audioFile(string $name = 'clip.wav'): UploadedFile
    {
        $contents = 'RIFF'.pack('V', 36).'WAVEfmt '.pack('V', 16).pack('v', 1).pack('v', 1)
            .pack('V', 8000).pack('V', 8000).pack('v', 1).pack('v', 8).'data'.pack('V', 0);

        return UploadedFile::fake()->createWithContent($name, $contents);
    }
}
