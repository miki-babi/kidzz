<?php

namespace Tests\Feature;

use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\GameScore;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class GameHintUsageTest extends TestCase
{
    use RefreshDatabase;

    public function test_mark_hint_used_persists_per_user_game_boolean(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Emotion Match',
            'routePath' => 'emotions',
            'status' => GameStatus::Active,
            'hints' => ['Look for the matching face'],
        ]);

        $this->actingAs($user)
            ->post(route('games.hint-used', $game))
            ->assertNoContent();

        $this->assertDatabaseHas('game_scores', [
            'user_id' => $user->id,
            'game_id' => $game->id,
            'hint_used' => true,
        ]);

        $this->actingAs($user)
            ->post(route('games.hint-used', $game))
            ->assertNoContent();

        $this->assertSame(
            1,
            GameScore::query()
                ->where('user_id', $user->id)
                ->where('game_id', $game->id)
                ->count(),
        );
    }

    public function test_games_catalog_exposes_hint_metadata(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors-hints',
            'status' => GameStatus::Active,
            'hints' => ['Find matching pairs'],
        ]);

        GameScore::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'score' => 80,
            'hint_used' => true,
        ]);

        $this->actingAs($user)
            ->get(route('games'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games')
                ->has('games', 1)
                ->where('games.0.has_hints', true)
                ->where('games.0.hints_count', 1)
                ->where('games.0.hint_used', true),
            );
    }

    public function test_game_show_includes_hints_payload(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors-show-hints',
            'status' => GameStatus::Active,
            'hints' => ['Watch the repeating order'],
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/show')
                ->where('game.routePath', 'match-colors-show-hints')
                ->where('game.has_hints', true)
                ->where('game.hints.0', 'Watch the repeating order'),
            );
    }
}
