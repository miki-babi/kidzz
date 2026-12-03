<?php

namespace Tests\Feature\Api;

use App\Enums\GameQueueStatus;
use App\Enums\GameStatus;
use App\Enums\SkillScoreEventType;
use App\Models\Game;
use App\Models\GameHistory;
use App\Models\GameScore;
use App\Models\ParentalControl;
use App\Models\Score;
use App\Models\Skill;
use App\Models\SkillScoreHistory;
use App\Models\User;
use App\Models\UserGameQueue;
use App\Models\UserProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ParentsApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_parents_overview_matches_player_progress_payload(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication',
            'category' => 'Pre-Game Domain',
            'description' => 'Functional communication skills',
            'is_active' => true,
            'max_score' => 3,
        ]);

        UserProfile::query()->create([
            'user_id' => $user->id,
            'child_name' => 'Alex',
            'age' => 6,
            'gender' => 'female',
            'sensory_sensitivity' => 'medium',
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 3,
        ]);

        SkillScoreHistory::query()->create([
            'user_id' => $user->id,
            'game_id' => null,
            'game_history_id' => null,
            'skill_id' => $skill->id,
            'event_type' => SkillScoreEventType::Onboarding,
            'score_before' => 0,
            'score_after' => 2,
            'delta' => 2,
            'context' => ['source' => 'onboarding'],
            'occurred_at' => now()->subDay(),
        ]);

        $game = Game::query()->create([
            'name' => 'Emotion Match',
            'routePath' => 'emotions',
            'category' => 'Social',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '1-3'],
            ],
        ]);

        $gameScore = GameScore::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'score' => 80,
        ]);

        $history = GameHistory::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'game_score_id' => $gameScore->id,
            'played_at' => now(),
            'duration' => 90,
            'session_score' => 80,
            'hint_count' => 1,
            'retry_count' => 2,
            'regression_applied' => 1,
        ]);

        SkillScoreHistory::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'game_history_id' => $history->id,
            'skill_id' => $skill->id,
            'event_type' => SkillScoreEventType::Award,
            'score_before' => 2,
            'score_after' => 3,
            'delta' => 1,
            'context' => ['game_score_percent' => 80],
            'occurred_at' => now(),
        ]);

        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'position' => 1,
            'status' => GameQueueStatus::Pending,
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/parents')
            ->assertOk()
            ->assertJsonPath('child_name', 'Alex')
            ->assertJsonPath('age', 6)
            ->assertJsonPath('gender', 'female')
            ->assertJsonPath('sensory_sensitivity', 'medium')
            ->assertJsonPath('summary.total_points_gained', 1)
            ->assertJsonPath('summary.skills_improving', 1)
            ->assertJsonPath('current_skills.0.score', 3)
            ->assertJsonPath('current_skills.0.status', 'improving')
            ->assertJsonPath('focus_skills.0.skill_id', $skill->id)
            ->assertJsonPath('recommended_games.0.id', $game->id)
            ->assertJsonPath('recommended_games.0.route_path', 'emotions')
            ->assertJsonPath('timeline.1.type', 'game_session')
            ->assertJsonPath('timeline.1.game_name', 'Emotion Match')
            ->assertJsonPath('shading_summary.attempts', 0);
    }

    public function test_parents_overview_requires_authentication(): void
    {
        $this->getJson('/api/parents')->assertUnauthorized();
    }

    public function test_controls_show_returns_defaults_when_unset(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        UserProfile::query()->create(['user_id' => $user->id, 'child_name' => 'Alex']);
        Sanctum::actingAs($user);

        $this->getJson('/api/parents/controls')
            ->assertOk()
            ->assertJsonPath('controls.schedule_enabled', false)
            ->assertJsonPath('controls.daily_limit_enabled', false)
            ->assertJsonPath('controls.daily_limit_minutes', 30)
            ->assertJsonPath('controls.timezone', 'Africa/Addis_Ababa')
            ->assertJsonPath('play_access.allowed', true)
            ->assertJsonPath('child_name', 'Alex');
    }

    public function test_controls_update_round_trips_schedule_and_daily_limit(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        Sanctum::actingAs($user);

        $this->putJson('/api/parents/controls', [
            'schedule_enabled' => true,
            'schedule_windows' => [
                ['start' => '16:00', 'end' => '19:00'],
            ],
            'daily_limit_enabled' => true,
            'daily_limit_minutes' => 45,
            'timezone' => 'Africa/Addis_Ababa',
        ])
            ->assertOk()
            ->assertJsonPath('controls.schedule_enabled', true)
            ->assertJsonPath('controls.schedule_windows.0.start', '16:00')
            ->assertJsonPath('controls.schedule_windows.0.end', '19:00')
            ->assertJsonPath('controls.daily_limit_enabled', true)
            ->assertJsonPath('controls.daily_limit_minutes', 45);

        $this->assertDatabaseHas(ParentalControl::class, [
            'user_id' => $user->id,
            'schedule_enabled' => true,
            'daily_limit_enabled' => true,
            'daily_limit_minutes' => 45,
            'timezone' => 'Africa/Addis_Ababa',
        ]);
    }

    public function test_controls_update_rejects_invalid_window_when_enabled(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        Sanctum::actingAs($user);

        $this->putJson('/api/parents/controls', [
            'schedule_enabled' => true,
            'schedule_windows' => [],
            'daily_limit_enabled' => false,
            'timezone' => 'Africa/Addis_Ababa',
        ])->assertStatus(422);
    }

    public function test_results_grouped_by_category_with_play_history(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Cognitive / Matching',
            'slug' => 'matching',
            'category' => 'Pre-Game Domain',
            'description' => 'Searching, selecting, matching, sorting, and simple problem solving.',
            'is_active' => true,
            'max_score' => 3,
        ]);
        $game = Game::query()->create([
            'name' => 'Memory Match',
            'routePath' => 'memory-match',
            'category' => 'Cognitive',
            'status' => GameStatus::Active,
        ]);
        $gameScore = GameScore::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'score' => 72,
        ]);
        $history = GameHistory::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'game_score_id' => $gameScore->id,
            'played_at' => now(),
            'duration' => 60,
            'session_score' => 72,
            'hint_count' => 0,
            'retry_count' => 1,
            'regression_applied' => 0,
        ]);
        SkillScoreHistory::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'game_history_id' => $history->id,
            'skill_id' => $skill->id,
            'event_type' => SkillScoreEventType::Award,
            'score_before' => 1,
            'score_after' => 2,
            'delta' => 1,
            'occurred_at' => now(),
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/games/results')
            ->assertOk()
            ->assertJsonPath('results.0.category', 'Cognitive')
            ->assertJsonPath('results.0.games.0.id', $game->id)
            ->assertJsonPath('results.0.games.0.name', 'Memory Match')
            ->assertJsonPath('results.0.games.0.best_score', 72)
            ->assertJsonPath('results.0.games.0.times_played', 1)
            ->assertJsonPath('results.0.games.0.total_duration', 60)
            ->assertJsonPath('results.0.games.0.play_history.0.session_score', 72)
            ->assertJsonPath('results.0.games.0.play_history.0.skill_changes.0.skill_name', 'Cognitive / Matching')
            ->assertJsonPath('results.0.games.0.play_history.0.skill_changes.0.delta', 1);
    }

    public function test_results_requires_authentication(): void
    {
        $this->getJson('/api/games/results')->assertUnauthorized();
    }
}
