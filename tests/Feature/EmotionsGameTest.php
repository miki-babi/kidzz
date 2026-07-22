<?php

namespace Tests\Feature;

use App\Enums\GameEngine;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EmotionsGameTest extends TestCase
{
    use RefreshDatabase;

    public function test_emotions_game_page_renders_rounds_payload(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['onboarded' => true]);
        $happyPath = 'games/emotions/happy.png';
        $sadPath = 'games/emotions/sad.png';
        Storage::disk('public')->put($happyPath, 'fake-image');
        Storage::disk('public')->put($sadPath, 'fake-image');

        $game = Game::query()->create([
            'name' => 'Find The Feeling',
            'routePath' => 'emotions',
            'engine' => GameEngine::Emotions,
            'status' => GameStatus::Active,
            'category' => 'Daily Routine',
            'emotions_config' => [
                'instruction' => 'Tap the correct face',
                'skill' => 'social',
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

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/show')
                ->where('game.routePath', 'emotions')
                ->where('game.engine', 'emotions')
                ->where('game.emotions.instruction', 'Tap the correct face')
                ->where('game.emotions.skill', 'social')
                ->where('game.emotions.rounds.0.instruction', 'Tap the happy face')
                ->where('game.emotions.rounds.0.correct_key', 'happy')
                ->where('game.emotions.rounds.0.choices.0.key', 'happy')
                ->where(
                    'game.emotions.rounds.0.choices.0.asset_url',
                    Storage::disk('public')->url($happyPath),
                )
                ->where('game.emotions.rounds.0.choices.0.media_type', 'image')
                ->where('game.emotions.rounds.0.voice.en', null)
                ->where('game.emotions.rounds.0.voice.am', null)
                ->where('game.matching', null)
            );
    }

    public function test_emotions_game_resolves_video_choice_media_type(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['onboarded' => true]);
        $happyPath = 'games/emotions/happy.mp4';
        $sadPath = 'games/emotions/sad.png';
        Storage::disk('public')->put($happyPath, 'fake-video');
        Storage::disk('public')->put($sadPath, 'fake-image');

        $game = Game::query()->create([
            'name' => 'Find The Feeling',
            'routePath' => 'emotions-video',
            'engine' => GameEngine::Emotions,
            'status' => GameStatus::Active,
            'category' => 'Daily Routine',
            'emotions_config' => [
                'instruction' => 'Tap the correct face',
                'skill' => 'social',
                'rounds' => [
                    [
                        'instruction' => 'Tap the happy face',
                        'choices' => [
                            [
                                'key' => 'happy',
                                'label' => 'Happy',
                                'asset' => $happyPath,
                                'media_type' => 'video',
                            ],
                            [
                                'key' => 'sad',
                                'label' => 'Sad',
                                'asset' => $sadPath,
                                'media_type' => 'image',
                            ],
                        ],
                        'correct_key' => 'happy',
                    ],
                ],
            ],
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/show')
                ->where('game.emotions.rounds.0.choices.0.media_type', 'video')
                ->where(
                    'game.emotions.rounds.0.choices.0.asset_url',
                    Storage::disk('public')->url($happyPath),
                )
                ->where('game.emotions.rounds.0.choices.1.media_type', 'image')
            );
    }

    public function test_emotions_game_defaults_missing_media_type_to_image(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['onboarded' => true]);
        $happyPath = 'games/emotions/happy.png';
        $sadPath = 'games/emotions/sad.png';
        Storage::disk('public')->put($happyPath, 'fake-image');
        Storage::disk('public')->put($sadPath, 'fake-image');

        $game = Game::query()->create([
            'name' => 'Legacy Media Types',
            'routePath' => 'emotions-legacy-media',
            'engine' => GameEngine::Emotions,
            'status' => GameStatus::Active,
            'emotions_config' => [
                'instruction' => 'Tap the correct face',
                'skill' => 'social',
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

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('game.emotions.rounds.0.choices.0.media_type', 'image')
                ->where('game.emotions.rounds.0.choices.1.media_type', 'image')
            );
    }

    public function test_emotions_game_resolves_round_voice_urls(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['onboarded' => true]);
        $happyPath = 'games/emotions/happy.png';
        $sadPath = 'games/emotions/sad.png';
        $voiceEn = 'games/voice/round-happy-en.mp3';
        $voiceAm = 'games/voice/round-happy-am.mp3';
        Storage::disk('public')->put($happyPath, 'fake-image');
        Storage::disk('public')->put($sadPath, 'fake-image');
        Storage::disk('public')->put($voiceEn, 'fake-audio');
        Storage::disk('public')->put($voiceAm, 'fake-audio');

        $game = Game::query()->create([
            'name' => 'Find The Feeling',
            'routePath' => 'emotions',
            'engine' => GameEngine::Emotions,
            'status' => GameStatus::Active,
            'emotions_config' => [
                'instruction' => 'Tap the correct face',
                'skill' => 'social',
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
                        'voice' => [
                            'en' => $voiceEn,
                            'am' => $voiceAm,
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
                ->where(
                    'game.emotions.rounds.0.voice.en',
                    Storage::disk('public')->url($voiceEn),
                )
                ->where(
                    'game.emotions.rounds.0.voice.am',
                    Storage::disk('public')->url($voiceAm),
                )
            );
    }

    public function test_react_engine_game_has_null_emotions_payload(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Tap Star',
            'routePath' => 'tap-star',
            'engine' => GameEngine::React,
            'status' => GameStatus::Active,
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/show')
                ->where('game.engine', 'react')
                ->where('game.emotions', null)
                ->where('game.matching', null)
            );
    }

    public function test_emotions_config_without_rounds_returns_null_payload(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Legacy Emotions',
            'routePath' => 'legacy-emotions',
            'engine' => GameEngine::Emotions,
            'status' => GameStatus::Active,
            'emotions_config' => [
                'instruction' => 'Old shape',
                'skill' => 'social',
            ],
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('game.engine', 'emotions')
                ->where('game.emotions', null)
            );
    }

    public function test_emotions_round_without_instruction_is_skipped(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['onboarded' => true]);
        $happyPath = 'games/emotions/happy.png';
        $sadPath = 'games/emotions/sad.png';
        Storage::disk('public')->put($happyPath, 'fake-image');
        Storage::disk('public')->put($sadPath, 'fake-image');

        $game = Game::query()->create([
            'name' => 'Find The Feeling',
            'routePath' => 'emotions',
            'engine' => GameEngine::Emotions,
            'status' => GameStatus::Active,
            'emotions_config' => [
                'instruction' => 'Tap the correct face',
                'skill' => 'social',
                'rounds' => [
                    [
                        'instruction' => '',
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

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('game.engine', 'emotions')
                ->where('game.emotions', null)
            );
    }
}
