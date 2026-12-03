<?php

namespace Tests\Feature;

use App\Enums\GameEngine;
use App\Enums\GameQueueStatus;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\User;
use App\Models\UserGameQueue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class GamePlatformVisibilityTest extends TestCase
{
    use RefreshDatabase;

    public function test_default_story_and_speech_games_are_hidden_from_web(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $webGame = Game::factory()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors-web',
            'status' => GameStatus::Active,
        ]);
        $story = Game::factory()->story()->create([
            'name' => 'Bathroom Story',
            'routePath' => 'bathroom-story',
            'status' => GameStatus::Active,
        ]);
        $speech = Game::factory()->speech()->create([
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

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->has('games', 1)
                ->where('games.0.routePath', $webGame->routePath)
            );

        $this->actingAs($user)
            ->get(route('games.show', $story))
            ->assertNotFound();

        $this->actingAs($user)
            ->get(route('games.show', $speech))
            ->assertNotFound();
    }

    public function test_story_game_can_be_opted_into_web(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::factory()->story()->create([
            'name' => 'Bathroom Story',
            'routePath' => 'bathroom-story-web',
            'status' => GameStatus::Active,
            'available_on_web' => true,
            'story_config' => [
                'pages' => [
                    [
                        'text' => ['en' => 'Hello', 'am' => ''],
                    ],
                ],
            ],
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/show')
                ->where('game.engine', 'story')
                ->where('game.story.pages.0.text.en', 'Hello')
            );
    }

    public function test_web_only_game_is_hidden_from_the_api_catalog(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        Game::factory()->create([
            'name' => 'Web Matching',
            'routePath' => 'web-matching',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
            'available_on_web' => true,
            'available_on_mobile' => false,
        ]);
        $mobileGame = Game::factory()->speech()->create([
            'name' => 'Say the Word',
            'routePath' => 'say-the-word-api',
            'status' => GameStatus::Active,
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/games')
            ->assertOk()
            ->assertJsonPath('games.0.routePath', $mobileGame->routePath)
            ->assertJsonMissing(['routePath' => 'web-matching']);

        $this->getJson('/api/games/web-matching')->assertNotFound();
    }

    public function test_mobile_only_queue_entries_survive_web_catalog_visits(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $webGame = Game::factory()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors-queue',
            'status' => GameStatus::Active,
        ]);
        $speech = Game::factory()->speech()->create([
            'name' => 'Say the Word',
            'routePath' => 'say-the-word-queue',
            'status' => GameStatus::Active,
        ]);
        $story = Game::factory()->story()->create([
            'name' => 'Bathroom Story',
            'routePath' => 'bathroom-story-queue',
            'status' => GameStatus::Active,
        ]);

        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $speech->id,
            'position' => 1,
            'status' => GameQueueStatus::Pending,
        ]);
        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $story->id,
            'position' => 2,
            'status' => GameQueueStatus::Pending,
        ]);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->has('games', 1)
                ->where('games.0.routePath', $webGame->routePath)
            );

        $this->actingAs($user)
            ->get(route('games'))
            ->assertOk();

        // Mid-cycle catalog visits must not wipe or reshuffle an existing pending queue.
        $this->assertDatabaseHas('user_game_queues', [
            'user_id' => $user->id,
            'game_id' => $speech->id,
            'status' => GameQueueStatus::Pending->value,
        ]);
        $this->assertDatabaseHas('user_game_queues', [
            'user_id' => $user->id,
            'game_id' => $story->id,
            'status' => GameQueueStatus::Pending->value,
        ]);
        $this->assertSame(
            2,
            UserGameQueue::query()
                ->where('user_id', $user->id)
                ->where('status', GameQueueStatus::Pending)
                ->count(),
        );
        $this->assertDatabaseMissing('user_game_queues', [
            'user_id' => $user->id,
            'game_id' => $webGame->id,
            'status' => GameQueueStatus::Pending->value,
        ]);
    }
}
