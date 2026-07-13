<?php

namespace Tests\Feature;

use App\Enums\GameEngine;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\User;
use Database\Seeders\GameSeeder;
use Database\Seeders\SkillSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TraceLettersGameTest extends TestCase
{
    use RefreshDatabase;

    public function test_trace_english_game_page_renders(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Trace Letters',
            'routePath' => 'trace-english',
            'engine' => GameEngine::React,
            'status' => GameStatus::Active,
            'category' => 'Communication Skill',
            'hints' => [
                'Follow the green dots in order along each stroke.',
            ],
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/show')
                ->where('game.routePath', 'trace-english')
                ->where('game.engine', 'react')
                ->where('game.name', 'Trace Letters')
            );
    }

    public function test_trace_amharic_game_page_renders(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Trace Fidel',
            'routePath' => 'trace-amharic',
            'engine' => GameEngine::React,
            'status' => GameStatus::Active,
            'category' => 'Communication Skill',
            'hints' => [
                'Follow the green dots in order along each stroke.',
            ],
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/show')
                ->where('game.routePath', 'trace-amharic')
                ->where('game.engine', 'react')
                ->where('game.name', 'Trace Fidel')
            );
    }

    public function test_game_seeder_includes_trace_games(): void
    {
        $this->seed([
            SkillSeeder::class,
            GameSeeder::class,
        ]);

        $this->assertDatabaseHas('games', [
            'routePath' => 'trace-english',
            'name' => 'Trace Letters',
        ]);

        $this->assertDatabaseHas('games', [
            'routePath' => 'trace-amharic',
            'name' => 'Trace Fidel',
        ]);
    }
}
