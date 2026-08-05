<?php

namespace Tests\Feature\Api;

use App\Models\Game;
use App\Models\GameHistory;
use App\Models\GameScore;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ParentsApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_overview_returns_progress_payload_for_user()
    {
        $user = User::factory()->create();
        UserProfile::query()->create([
            'user_id' => $user->id,
            'child_name' => 'Maya',
        ]);

        $game = Game::factory()->matching()->create([
            'routePath' => 'match-colors',
        ]);

        $gameScore = GameScore::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'score' => 85,
        ]);

        GameHistory::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'game_score_id' => $gameScore->id,
            'played_at' => now(),
            'duration' => 120,
            'session_score' => 85,
            'hint_count' => 0,
            'retry_count' => 0,
            'regression_applied' => 0,
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/parents/overview')
            ->assertOk()
            ->assertJsonPath('child_name', 'Maya')
            ->assertJsonStructure([
                'child_name', 'assessed_at',
                'focus_duration_minutes', 'task_accuracy',
                'tracked_skills', 'games_played',
                'summary' => [
                    'total_points_gained', 'skills_improving', 'skills_stable',
                    'skills_needs_practice', 'skills_declining',
                    'games_played', 'focus_duration_minutes', 'task_accuracy',
                ],
                'focus_skills', 'recommended_games', 'initial_assessment',
                'current_skills',
                'timeline' => ['*' => [
                    'type', 'occurred_at',
                ]],
                'shading_summary' => [
                    'attempts', 'completed_attempts', 'completion_rate',
                    'average_coverage', 'average_color_accuracy',
                    'boundary_control', 'average_checks', 'trend',
                    'target_level', 'profile_score',
                ],
                'skill_graphs',
            ]);
    }

    public function test_overview_returns_empty_progress_when_no_activity()
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $this->getJson('/api/parents/overview')
            ->assertOk()
            ->assertJsonPath('child_name', null)
            ->assertJsonPath('summary.games_played', 0)
            ->assertJsonPath('current_skills', [])
            ->assertJsonPath('timeline', [])
            ->assertJsonPath('recommended_games', []);
    }

    public function test_overview_requires_authentication()
    {
        $this->getJson('/api/parents/overview')->assertUnauthorized();
    }

    public function test_controls_returns_defaults_and_play_access()
    {
        $user = User::factory()->create();
        UserProfile::query()->create([
            'user_id' => $user->id,
            'child_name' => 'Maya',
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/parents/controls')
            ->assertOk()
            ->assertJsonPath('user_id', $user->id)
            ->assertJsonPath('schedule_enabled', false)
            ->assertJsonPath('daily_limit_enabled', false)
            ->assertJsonPath('play_access.allowed', true)
            ->assertJsonPath('child_name', 'Maya');
    }

    public function test_update_persists_controls_and_changes_play_access()
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $this->putJson('/api/parents/controls', [
            'schedule_enabled' => true,
            'schedule_windows' => [
                ['start' => '16:00', 'end' => '19:00'],
            ],
            'daily_limit_enabled' => true,
            'daily_limit_minutes' => 30,
            'timezone' => 'Africa/Addis_Ababa',
        ])
            ->assertOk()
            ->assertJsonPath('controls.schedule_enabled', true)
            ->assertJsonPath('controls.daily_limit_minutes', 30);

        $this->getJson('/api/parents/play-access')
            ->assertOk()
            ->assertJsonPath('schedule_enabled', true)
            ->assertJsonPath('daily_limit_enabled', true)
            ->assertJsonPath('daily_limit_minutes', 30);
    }

    public function test_update_validates_schedule_windows()
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $this->putJson('/api/parents/controls', [
            'schedule_enabled' => true,
            'schedule_windows' => [],
            'daily_limit_enabled' => false,
            'daily_limit_minutes' => null,
            'timezone' => 'Africa/Addis_Ababa',
        ])->assertUnprocessable();
    }

    public function test_controls_endpoints_require_authentication()
    {
        $this->getJson('/api/parents/controls')->assertUnauthorized();
        $this->putJson('/api/parents/controls')->assertUnauthorized();
        $this->getJson('/api/parents/play-access')->assertUnauthorized();
    }
}
