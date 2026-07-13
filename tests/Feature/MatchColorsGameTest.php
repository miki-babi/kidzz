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

class MatchColorsGameTest extends TestCase
{
    use RefreshDatabase;

    public function test_match_colors_game_page_renders_matching_rounds_payload(): void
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
                            [
                                'key' => 'green',
                                'label' => 'Green',
                                'type' => 'color',
                                'color' => '#22c55e',
                            ],
                        ],
                        'correct_key' => 'red',
                    ],
                ],
            ],
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/show')
                ->where('game.routePath', 'match-colors')
                ->where('game.engine', 'matching')
                ->where('game.matching.instruction', 'Drag the matching color')
                ->where('game.matching.rounds.0.correct_key', 'red')
                ->where('game.matching.rounds.0.center.color', '#ef4444')
                ->where('game.matching.rounds.0.choices.0.key', 'red')
                ->where('game.matching.rounds.0.voice.en', null)
                ->where('game.matching.rounds.0.voice.am', null)
            );
    }

    public function test_matching_game_resolves_round_voice_urls(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['onboarded' => true]);
        $voiceEn = 'games/voice/round-red-en.mp3';
        $voiceAm = 'games/voice/round-red-am.mp3';
        Storage::disk('public')->put($voiceEn, 'fake-audio');
        Storage::disk('public')->put($voiceAm, 'fake-audio');

        $game = Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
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
                    'game.matching.rounds.0.voice.en',
                    Storage::disk('public')->url($voiceEn),
                )
                ->where(
                    'game.matching.rounds.0.voice.am',
                    Storage::disk('public')->url($voiceAm),
                )
            );
    }

    public function test_matching_game_resolves_image_asset_urls_for_rounds(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['onboarded' => true]);
        $assetPath = 'games/matching/apple.png';
        Storage::disk('public')->put($assetPath, 'fake-image');

        $game = Game::query()->create([
            'name' => 'Match Fruits',
            'routePath' => 'match-fruits',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
            'matching_config' => [
                'instruction' => 'Drag the matching fruit',
                'skill' => 'matching',
                'rounds' => [
                    [
                        'center' => [
                            'label' => 'Apple outline',
                            'type' => 'image',
                            'asset' => $assetPath,
                        ],
                        'choices' => [
                            [
                                'key' => 'apple',
                                'label' => 'Apple',
                                'type' => 'image',
                                'asset' => $assetPath,
                            ],
                            [
                                'key' => 'banana',
                                'label' => 'Banana',
                                'type' => 'image',
                                'asset' => $assetPath,
                            ],
                        ],
                        'correct_key' => 'apple',
                    ],
                ],
            ],
        ]);

        $expectedUrl = Storage::disk('public')->url($assetPath);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('game.engine', 'matching')
                ->where('game.matching.rounds.0.center.asset_url', $expectedUrl)
                ->where('game.matching.rounds.0.choices.0.asset_url', $expectedUrl)
            );
    }

    public function test_react_engine_game_still_renders_by_route_path(): void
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
                ->where('game.matching', null)
            );
    }

    public function test_old_items_shape_without_rounds_returns_null_matching_payload(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Legacy Match',
            'routePath' => 'legacy-match',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
            'matching_config' => [
                'instruction' => 'Old shape',
                'skill' => 'matching',
                'items' => [
                    ['key' => 'red', 'label' => 'Red', 'type' => 'color', 'color' => '#ef4444'],
                ],
            ],
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('game.engine', 'matching')
                ->where('game.matching', null)
            );
    }
}
