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

class StoryGameTest extends TestCase
{
    use RefreshDatabase;

    public function test_story_game_page_renders_pages_payload(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['onboarded' => true]);
        $illustrationPath = 'games/story/bathroom.png';
        $voiceEnPath = 'games/voice/page-1-en.mp3';
        Storage::disk('public')->put($illustrationPath, 'fake-image');
        Storage::disk('public')->put($voiceEnPath, 'fake-audio');

        $game = Game::query()->create([
            'name' => 'Potty Story',
            'routePath' => 'potty-story',
            'engine' => GameEngine::Story,
            'status' => GameStatus::Active,
            'category' => 'Language',
            'available_on_web' => true,
            'available_on_mobile' => true,
            'story_config' => [
                'pages' => [
                    [
                        'illustration' => $illustrationPath,
                        'text' => [
                            'en' => 'Everybody uses the bathroom every single day.',
                            'am' => '',
                        ],
                        'voice' => [
                            'en' => $voiceEnPath,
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
                ->where('game.routePath', 'potty-story')
                ->where('game.engine', 'story')
                ->where(
                    'game.story.pages.0.illustration_url',
                    Storage::disk('public')->url($illustrationPath),
                )
                ->where(
                    'game.story.pages.0.text.en',
                    'Everybody uses the bathroom every single day.',
                )
                ->where(
                    'game.story.pages.0.voice.en',
                    Storage::disk('public')->url($voiceEnPath),
                )
                ->where('game.matching', null)
                ->where('game.emotions', null)
            );
    }

    public function test_non_story_game_does_not_expose_story_pages(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors-with-story-config',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
            'story_config' => [
                'pages' => [
                    [
                        'text' => ['en' => 'Should not leak', 'am' => ''],
                    ],
                ],
            ],
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/show')
                ->where('game.engine', 'matching')
                ->where('game.story', null)
            );
    }
}
