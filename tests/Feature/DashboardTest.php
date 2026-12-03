<?php

namespace Tests\Feature;

use App\Enums\GameQueueStatus;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\PaymentTracking;
use App\Models\Score;
use App\Models\Skill;
use App\Models\User;
use App\Models\UserGameQueue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $response = $this->get(route('dashboard'));
        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $user = User::factory()->create([
            'onboarded' => true,
        ]);
        $this->actingAs($user);

        $response = $this->get(route('dashboard'));
        $response->assertOk();
    }

    public function test_dashboard_exposes_unlocked_games_for_all_accounts(): void
    {
        $user = User::factory()->create([
            'onboarded' => true,
        ]);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('hasActiveAccount', false)
                ->missing('freeGamesLimit'),
            );
    }

    public function test_dashboard_marks_premium_accounts_as_active(): void
    {
        $user = User::factory()->create([
            'onboarded' => true,
        ]);

        PaymentTracking::query()->create([
            'user_id' => $user->id,
            'plan_type' => 'premium',
            'is_active' => true,
        ]);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('hasActiveAccount', true)
                ->missing('freeGamesLimit'),
            );
    }

    public function test_dashboard_uses_skill_based_queue_for_recommendations(): void
    {
        $user = User::factory()->create([
            'onboarded' => true,
        ]);

        $skill = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 2,
        ]);

        $recommendedGame = Game::query()->create([
            'name' => 'Queued Game',
            'routePath' => 'queued-game',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '1-3'],
            ],
        ]);

        Game::query()->create([
            'name' => 'Other Game',
            'routePath' => 'other-game',
            'status' => GameStatus::Active,
        ]);

        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $recommendedGame->id,
            'position' => 1,
            'status' => GameQueueStatus::Pending,
        ]);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('games.0.id', $recommendedGame->id)
                ->where('games.0.category', 'Recommended')
                ->where('queuedGames.0.id', $recommendedGame->id)
                ->where('queuedGames.0.routePath', 'queued-game'),
            );
    }

    public function test_dashboard_exposes_queue_progress_and_categories(): void
    {
        $user = User::factory()->create([
            'onboarded' => true,
        ]);

        $routineGame = Game::query()->create([
            'name' => 'Brush Teeth',
            'routePath' => 'brush-teeth',
            'status' => GameStatus::Active,
            'category' => 'Daily Routine',
        ]);

        Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors',
            'status' => GameStatus::Active,
            'category' => 'Sensory Space',
        ]);

        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $routineGame->id,
            'position' => 1,
            'status' => GameQueueStatus::Completed,
        ]);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('queueProgress.completed', 0)
                ->where('queueProgress.total', 2)
                ->has('categories', 2)
                ->where('categories.0.name', fn (string $name) => in_array($name, ['Daily Routine', 'Sensory Space'], true))
                ->where('categories', fn ($categories) => collect($categories)->pluck('name')->sort()->values()->all() === ['Daily Routine', 'Sensory Space']),
            );
    }
}
