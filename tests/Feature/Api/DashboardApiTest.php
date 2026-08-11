<?php

namespace Tests\Feature\Api;

use App\Enums\GameQueueStatus;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\User;
use App\Models\UserGameQueue;
use App\Models\UserProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DashboardApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_denied_access_to_the_dashboard()
    {
        $this->getJson('/api/dashboard')->assertStatus(401);
    }

    public function test_dashboard_returns_catalog_categories_and_queue_progress()
    {
        $user = User::factory()->create(['onboarded' => true]);

        Game::factory()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors',
            'category' => 'Sensory Space',
            'status' => GameStatus::Active,
        ]);

        Game::factory()->create([
            'name' => 'Trace Letters',
            'routePath' => 'trace-english',
            'category' => 'Communication Skill',
            'status' => GameStatus::Active,
        ]);

        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => Game::query()->first()->id,
            'position' => 1,
            'status' => GameQueueStatus::Completed,
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonCount(2, 'games')
            ->assertJsonCount(2, 'categories')
            ->assertJsonStructure([
                'child_name',
                'queued_games',
                'games',
                'categories',
                'queue_progress' => ['completed', 'total'],
                'play_access',
                'game_queue' => ['pending', 'pending_count', 'completed_count', 'total_count'],
            ])
            ->assertJsonPath('queue_progress.completed', 1)
            ->assertJsonPath('queue_progress.total', 2);
    }

    public function test_dashboard_includes_child_name_from_profile()
    {
        $user = User::factory()->create(['onboarded' => true]);

        UserProfile::query()->create([
            'user_id' => $user->id,
            'child_name' => 'Alex',
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonPath('child_name', 'Alex');
    }
}
