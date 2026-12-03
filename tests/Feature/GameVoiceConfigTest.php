<?php

namespace Tests\Feature;

use App\Enums\GameEngine;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\User;
use App\Support\VoiceConfigPresenter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class GameVoiceConfigTest extends TestCase
{
    use RefreshDatabase;

    public function test_voice_config_presenter_resolves_storage_urls(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('games/voice/instruction.mp3', 'audio');
        Storage::disk('public')->put('games/voice/ha.mp3', 'audio');

        $payload = VoiceConfigPresenter::toPlayPayload([
            'instruction' => 'games/voice/instruction.mp3',
            'success' => null,
            'prompts' => [
                [
                    'key' => 'ha',
                    'label' => 'Trace ሀ',
                    'file' => 'games/voice/ha.mp3',
                ],
                [
                    'key' => 'missing',
                    'label' => 'No file',
                    'file' => null,
                ],
            ],
        ]);

        $this->assertNotNull($payload['instruction']['en']);
        $this->assertNull($payload['instruction']['am']);
        $this->assertNull($payload['success']['en']);
        $this->assertArrayHasKey('ha', $payload['prompts']);
        $this->assertArrayNotHasKey('missing', $payload['prompts']);
        $this->assertStringContainsString('games/voice/instruction.mp3', $payload['instruction']['en']);
        $this->assertStringContainsString('games/voice/ha.mp3', $payload['prompts']['ha']['en']);
        $this->assertStringContainsString('games/voice/ha.mp3', $payload['prompts']['ha']['am']);
    }

    public function test_voice_config_presenter_resolves_bilingual_clips(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('games/voice/en.mp3', 'audio');
        Storage::disk('public')->put('games/voice/am.mp3', 'audio');

        $payload = VoiceConfigPresenter::toPlayPayload([
            'instruction' => [
                'en' => 'games/voice/en.mp3',
                'am' => 'games/voice/am.mp3',
            ],
            'success' => [
                'en' => 'games/voice/en.mp3',
                'am' => null,
            ],
            'prompts' => [
                [
                    'key' => 'A',
                    'file' => [
                        'en' => 'games/voice/en.mp3',
                        'am' => 'games/voice/am.mp3',
                    ],
                ],
            ],
        ]);

        $this->assertStringContainsString('games/voice/en.mp3', $payload['instruction']['en']);
        $this->assertStringContainsString('games/voice/am.mp3', $payload['instruction']['am']);
        $this->assertStringContainsString('games/voice/en.mp3', $payload['success']['en']);
        $this->assertNull($payload['success']['am']);
        $this->assertStringContainsString('games/voice/am.mp3', $payload['prompts']['A']['am']);
    }

    public function test_game_show_includes_resolved_voice_payload(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('games/voice/tap.mp3', 'audio');
        Storage::disk('public')->put('games/voice/great.mp3', 'audio');
        Storage::disk('public')->put('games/voice/happy.mp3', 'audio');

        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors-voice',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
            'voice_config' => [
                'instruction' => [
                    'en' => 'games/voice/tap.mp3',
                    'am' => null,
                ],
                'success' => [
                    'en' => 'games/voice/great.mp3',
                    'am' => null,
                ],
                'prompts' => [
                    [
                        'key' => 'happy',
                        'label' => 'Tap happy',
                        'file' => [
                            'en' => 'games/voice/happy.mp3',
                            'am' => null,
                        ],
                    ],
                ],
            ],
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/show')
                ->where('game.routePath', 'match-colors-voice')
                ->where('game.voice.instruction.en', Storage::disk('public')->url('games/voice/tap.mp3'))
                ->where('game.voice.instruction.am', null)
                ->where('game.voice.success.en', Storage::disk('public')->url('games/voice/great.mp3'))
                ->where('game.voice.prompts.happy.en', Storage::disk('public')->url('games/voice/happy.mp3'))
            );
    }

    public function test_game_show_returns_empty_voice_when_config_missing(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors-empty-voice',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/show')
                ->where('game.voice.instruction.en', null)
                ->where('game.voice.instruction.am', null)
                ->where('game.voice.success.en', null)
                ->where('game.voice.success.am', null)
                ->where('game.voice.prompts', [])
            );
    }

    public function test_trace_prompt_audio_is_mirrored_for_both_ui_languages(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('games/voice/letter-a.mp3', 'audio');

        $payload = VoiceConfigPresenter::toPlayPayload([
            'prompts' => [
                [
                    'key' => 'A',
                    'label' => 'A',
                    'file' => 'games/voice/letter-a.mp3',
                ],
            ],
        ]);

        $this->assertSame(
            $payload['prompts']['A']['en'],
            $payload['prompts']['A']['am'],
        );
        $this->assertStringContainsString('letter-a.mp3', $payload['prompts']['A']['en']);
    }
}
