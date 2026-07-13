<?php

namespace Tests\Feature;

use App\Enums\GameStatus;
use App\Enums\SkillScoreEventType;
use App\Models\Game;
use App\Models\GameHistory;
use App\Models\GameScore;
use App\Models\Score;
use App\Models\Skill;
use App\Models\SkillScoreHistory;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ParentsProgressTest extends TestCase
{
    use RefreshDatabase;

    public function test_parents_page_includes_progress_story_payload(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication',
            'category' => 'Communication',
            'is_active' => true,
        ]);

        UserProfile::query()->create([
            'user_id' => $user->id,
            'child_name' => 'Alex',
            'age' => 6,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 58,
        ]);

        SkillScoreHistory::query()->create([
            'user_id' => $user->id,
            'game_id' => null,
            'game_history_id' => null,
            'skill_id' => $skill->id,
            'event_type' => SkillScoreEventType::Onboarding,
            'score_before' => 0,
            'score_after' => 50,
            'delta' => 50,
            'context' => ['source' => 'onboarding'],
            'occurred_at' => now()->subDay(),
        ]);

        $game = Game::query()->create([
            'name' => 'Emotion Match',
            'routePath' => 'emotions',
            'category' => 'Social',
            'status' => GameStatus::Active,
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
            'score_before' => 50,
            'score_after' => 58,
            'delta' => 8,
            'context' => ['game_score_percent' => 80],
            'occurred_at' => now(),
        ]);

        SkillScoreHistory::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'game_history_id' => $history->id,
            'skill_id' => $skill->id,
            'event_type' => SkillScoreEventType::Regression,
            'score_before' => 58,
            'score_after' => 58,
            'delta' => 0,
            'context' => ['regression_multiplier' => 1],
            'occurred_at' => now(),
        ]);

        $this->actingAs($user)
            ->get(route('parents.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('parents/index')
                ->where('child_name', 'Alex')
                ->has('assessed_at')
                ->where('focus_duration_minutes', 2)
                ->where('task_accuracy', 80)
                ->where('tracked_skills', 1)
                ->has('initial_assessment', 1)
                ->where('initial_assessment.0.skill_name', 'Communication')
                ->where('initial_assessment.0.score', 50)
                ->has('current_skills', 1)
                ->where('current_skills.0.score', 58)
                ->where('current_skills.0.change_from_baseline', 8)
                ->has('timeline', 2)
                ->where('timeline.0.type', 'onboarding')
                ->where('timeline.1.type', 'game_session')
                ->where('timeline.1.game_name', 'Emotion Match')
                ->where('timeline.1.total_awarded', 8)
                ->where('timeline.1.total_regressed', 0)
                ->where('timeline.1.net_change', 8)
                ->has('timeline.1.skill_changes', 2)
                ->has('skill_graphs', 1)
                ->where('skill_graphs.0.skill_name', 'Communication')
                ->where('skill_graphs.0.baseline', 50)
                ->where('skill_graphs.0.current', 58)
                ->has('skill_graphs.0.points', 3)
                ->where('skill_graphs.0.points.0.event_type', 'onboarding')
                ->where('skill_graphs.0.points.0.score', 50)
                ->where('skill_graphs.0.points.1.score', 58)
            );
    }

    public function test_parents_page_scopes_progress_to_authenticated_user(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $otherUser = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Memory',
            'slug' => 'memory',
            'category' => 'Cognitive',
            'is_active' => true,
        ]);

        Score::query()->create([
            'user_id' => $otherUser->id,
            'skill_id' => $skill->id,
            'score' => 70,
        ]);

        SkillScoreHistory::query()->create([
            'user_id' => $otherUser->id,
            'game_id' => null,
            'game_history_id' => null,
            'skill_id' => $skill->id,
            'event_type' => SkillScoreEventType::Onboarding,
            'score_before' => 0,
            'score_after' => 70,
            'delta' => 70,
            'occurred_at' => now(),
        ]);

        $this->actingAs($user)
            ->get(route('parents.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('parents/index')
                ->where('focus_duration_minutes', 0)
                ->where('task_accuracy', 0)
                ->where('tracked_skills', 0)
                ->where('initial_assessment', [])
                ->where('current_skills', [])
                ->where('timeline', [])
                ->where('skill_graphs', [])
            );
    }
}
