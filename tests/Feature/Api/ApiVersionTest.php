<?php

namespace Tests\Feature\Api;

use App\Enums\GameEngine;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApiVersionTest extends TestCase
{
    use RefreshDatabase;

    public function test_v1_catalog_matches_unversioned_alias(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
            'category' => 'matching',
            'hints' => ['Look carefully'],
        ]);

        Sanctum::actingAs($user);

        $unversioned = $this->getJson('/api/games')
            ->assertOk()
            ->json();

        $versioned = $this->getJson('/api/v1/games')
            ->assertOk()
            ->json();

        $this->assertSame($unversioned, $versioned);
        $this->assertSame($game->routePath, $versioned['games'][0]['routePath']);
    }
}
