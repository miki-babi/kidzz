<?php

namespace Tests\Feature;

use App\Enums\GameEngine;
use App\Enums\GameStatus;
use App\Filament\Resources\Games\Pages\EditGame;
use App\Models\Game;
use App\Models\User;
use App\Support\VoiceConfigPresenter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Livewire\Livewire;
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
            'name' => 'Help The Plant',
            'routePath' => 'cause-effect',
            'engine' => GameEngine::React,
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
                ->where('game.routePath', 'cause-effect')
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
            'name' => 'Trace Letters',
            'routePath' => 'trace-english',
            'engine' => GameEngine::React,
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

    public function test_admin_can_save_bilingual_voice_config_on_game(): void
    {
        Storage::fake('public');

        $instructionEn = UploadedFile::fake()
            ->create('instruction-en.mp3', 100, 'audio/mpeg')
            ->store('games/voice', 'public');

        $instructionAm = UploadedFile::fake()
            ->create('instruction-am.mp3', 100, 'audio/mpeg')
            ->store('games/voice', 'public');

        $promptEn = UploadedFile::fake()
            ->create('happy-en.mp3', 100, 'audio/mpeg')
            ->store('games/voice', 'public');

        $admin = User::factory()->create([
            'is_admin' => true,
        ]);

        $game = Game::query()->create([
            'name' => 'Emotions',
            'routePath' => 'emotions',
            'engine' => GameEngine::React,
            'status' => GameStatus::Active,
            'level' => 1,
            'min_age' => 3,
            'max_age' => 8,
            'score_regression' => 0,
        ]);

        $this->actingAs($admin);

        Livewire::test(EditGame::class, ['record' => $game->getRouteKey()])
            ->fillForm([
                'voice_config' => [
                    'instruction' => [
                        'en' => [$instructionEn],
                        'am' => [$instructionAm],
                    ],
                    'success' => [
                        'en' => null,
                        'am' => null,
                    ],
                    'prompts' => [
                        [
                            'key' => 'A',
                            'label' => 'Letter A',
                            'file' => [$promptEn],
                        ],
                    ],
                ],
            ])
            ->call('save')
            ->assertHasNoFormErrors();

        $game->refresh();

        $instruction = $game->voice_config['instruction'] ?? null;
        $this->assertIsArray($instruction);
        $this->assertNotEmpty($instruction['en'] ?? null);
        $this->assertNotEmpty($instruction['am'] ?? null);
        $this->assertSame('A', $game->voice_config['prompts'][0]['key'] ?? null);
        $this->assertNotEmpty($game->voice_config['prompts'][0]['file'] ?? null);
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
