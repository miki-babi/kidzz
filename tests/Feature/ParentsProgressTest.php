<?php

namespace Tests\Feature;

use App\Enums\GameQueueStatus;
use App\Enums\GameStatus;
use App\Enums\SkillScoreEventType;
use App\Models\Game;
use App\Models\GameHistory;
use App\Models\GameScore;
use App\Models\Score;
use App\Models\Skill;
use App\Models\SkillScoreHistory;
use App\Models\User;
use App\Models\UserGameQueue;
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
            'category' => 'Pre-Game Domain',
            'description' => 'Functional communication skills',
            'is_active' => true,
            'max_score' => 3,
        ]);

        UserProfile::query()->create([
            'user_id' => $user->id,
            'child_name' => 'Alex',
            'age' => 6,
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

        SkillScoreHistory::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'game_history_id' => $history->id,
            'skill_id' => $skill->id,
            'event_type' => SkillScoreEventType::Regression,
            'score_before' => 3,
            'score_after' => 3,
            'delta' => 0,
            'context' => ['regression_multiplier' => 1],
            'occurred_at' => now(),
        ]);

        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'position' => 1,
            'status' => GameQueueStatus::Pending,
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
                ->where('games_played', 1)
                ->where('summary.total_points_gained', 1)
                ->where('summary.skills_improving', 1)
                ->where('summary.skills_needs_practice', 0)
                ->where('summary.games_played', 1)
                ->has('initial_assessment', 1)
                ->where('initial_assessment.0.skill_name', 'Communication')
                ->where('initial_assessment.0.description', 'Functional communication skills')
                ->where('initial_assessment.0.score', 2)
                ->has('current_skills', 1)
                ->where('current_skills.0.score', 3)
                ->where('current_skills.0.baseline_score', 2)
                ->where('current_skills.0.change_from_baseline', 1)
                ->where('current_skills.0.status', 'improving')
                ->where('current_skills.0.description', 'Functional communication skills')
                ->has('focus_skills', 1)
                ->where('focus_skills.0.skill_id', $skill->id)
                ->has('recommended_games', 1)
                ->where('recommended_games.0.id', $game->id)
                ->where('recommended_games.0.route_path', 'emotions')
                ->has('timeline', 2)
                ->where('timeline.0.type', 'onboarding')
                ->where('timeline.1.type', 'game_session')
                ->where('timeline.1.game_name', 'Emotion Match')
                ->where('timeline.1.total_awarded', 1)
                ->where('timeline.1.total_regressed', 0)
                ->where('timeline.1.net_change', 1)
                ->has('timeline.1.skill_changes', 2)
                ->has('skill_graphs', 1)
                ->where('skill_graphs.0.skill_name', 'Communication')
                ->where('skill_graphs.0.baseline', 2)
                ->where('skill_graphs.0.current', 3)
                ->has('skill_graphs.0.points', 3)
                ->where('skill_graphs.0.points.0.event_type', 'onboarding')
                ->where('skill_graphs.0.points.0.score', 2)
                ->where('skill_graphs.0.points.1.score', 3)
            );
    }

    public function test_parents_page_scopes_progress_to_authenticated_user(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $otherUser = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Cognitive / Matching',
            'slug' => 'matching',
            'category' => 'Pre-Game Domain',
            'description' => 'Searching, selecting, matching, sorting, and simple problem solving.',
            'is_active' => true,
            'max_score' => 3,
        ]);

        Score::query()->create([
            'user_id' => $otherUser->id,
            'skill_id' => $skill->id,
            'score' => 3,
        ]);

        SkillScoreHistory::query()->create([
            'user_id' => $otherUser->id,
            'game_id' => null,
            'game_history_id' => null,
            'skill_id' => $skill->id,
            'event_type' => SkillScoreEventType::Onboarding,
            'score_before' => 0,
            'score_after' => 3,
            'delta' => 3,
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
                ->where('games_played', 0)
                ->where('summary.total_points_gained', 0)
                ->where('summary.skills_improving', 0)
                ->where('focus_skills', [])
                ->where('recommended_games', [])
                ->where('initial_assessment', [])
                ->where('current_skills', [])
                ->where('timeline', [])
                ->where('skill_graphs', [])
            );
    }

    public function test_parents_page_prioritizes_needs_practice_skills_and_matching_games(): void
    {
        $user = User::factory()->create(['onboarded' => true]);

        $matching = Skill::query()->create([
            'name' => 'Cognitive / Matching',
            'slug' => 'matching',
            'category' => 'Pre-Game Domain',
            'description' => 'Searching, selecting, matching, sorting, and simple problem solving.',
            'is_active' => true,
            'max_score' => 3,
        ]);
        $communication = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication',
            'category' => 'Pre-Game Domain',
            'description' => 'Functional communication skills',
            'is_active' => true,
            'max_score' => 3,
        ]);
        $attention = Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention',
            'category' => 'Pre-Game Domain',
            'description' => 'Orienting to a shared target and sustaining engagement.',
            'is_active' => true,
            'max_score' => 3,
        ]);

        UserProfile::query()->create([
            'user_id' => $user->id,
            'child_name' => 'Gwendolyn',
            'age' => 7,
        ]);

        foreach ([
            [$matching, 0, 0],
            [$communication, 1, 3],
            [$attention, 1, 1],
        ] as [$skill, $baseline, $current]) {
            Score::query()->create([
                'user_id' => $user->id,
                'skill_id' => $skill->id,
                'score' => $current,
            ]);

            SkillScoreHistory::query()->create([
                'user_id' => $user->id,
                'game_id' => null,
                'game_history_id' => null,
                'skill_id' => $skill->id,
                'event_type' => SkillScoreEventType::Onboarding,
                'score_before' => 0,
                'score_after' => $baseline,
                'delta' => $baseline,
                'occurred_at' => now()->subDays(3),
            ]);
        }

        $matchingGame = Game::query()->create([
            'name' => 'Object Match',
            'routePath' => 'memory-match',
            'category' => 'Cognitive',
            'status' => GameStatus::Active,
            'description' => 'Practice remembering pairs.',
            'target_skills' => [
                ['skill_id' => $matching->id, 'score_range' => '0-1'],
            ],
        ]);
        $patternGame = Game::query()->create([
            'name' => 'Remember the Pattern',
            'routePath' => 'remember-pattern',
            'category' => 'Cognitive',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $matching->id, 'score_range' => '0-1'],
            ],
        ]);
        $communicationGame = Game::query()->create([
            'name' => 'Word Builder',
            'routePath' => 'word-builder',
            'category' => 'Language',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $communication->id, 'score_range' => '1-3'],
            ],
        ]);

        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $communicationGame->id,
            'position' => 1,
            'status' => GameQueueStatus::Pending,
        ]);
        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $matchingGame->id,
            'position' => 2,
            'status' => GameQueueStatus::Pending,
        ]);
        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $patternGame->id,
            'position' => 3,
            'status' => GameQueueStatus::Pending,
        ]);

        $this->actingAs($user)
            ->get(route('parents.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('parents/index')
                ->where('summary.skills_improving', 1)
                ->where('summary.skills_needs_practice', 2)
                ->where('summary.total_points_gained', 2)
                ->has('focus_skills', 2)
                ->where('focus_skills.0.skill_name', 'Cognitive / Matching')
                ->where('focus_skills.0.status', 'needs_practice')
                ->where('focus_skills.1.skill_name', 'Attention')
                ->where('focus_skills.1.status', 'needs_practice')
                ->has('recommended_games', 3)
                ->where('recommended_games.0.name', 'Object Match')
                ->where('recommended_games.1.name', 'Remember the Pattern')
                ->where('recommended_games.2.name', 'Word Builder')
            );
    }

    public function test_parents_page_falls_back_to_queue_order_when_no_focus_skill_matches(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $matching = Skill::query()->create([
            'name' => 'Cognitive / Matching',
            'slug' => 'matching-fallback',
            'category' => 'Pre-Game Domain',
            'description' => 'Searching, selecting, matching, sorting, and simple problem solving.',
            'is_active' => true,
            'max_score' => 3,
        ]);
        $communication = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication-fallback',
            'category' => 'Pre-Game Domain',
            'description' => 'Functional communication skills',
            'is_active' => true,
            'max_score' => 3,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $matching->id,
            'score' => 1,
        ]);
        SkillScoreHistory::query()->create([
            'user_id' => $user->id,
            'skill_id' => $matching->id,
            'event_type' => SkillScoreEventType::Onboarding,
            'score_before' => 0,
            'score_after' => 1,
            'delta' => 1,
            'occurred_at' => now()->subDay(),
        ]);

        $languageGame = Game::query()->create([
            'name' => 'Word Builder',
            'routePath' => 'word-builder-fallback',
            'category' => 'Language',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $communication->id, 'score_range' => '1-3'],
            ],
        ]);
        $socialGame = Game::query()->create([
            'name' => 'Feelings Finder',
            'routePath' => 'feelings-finder',
            'category' => 'Social',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $communication->id, 'score_range' => '1-3'],
            ],
        ]);

        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $languageGame->id,
            'position' => 1,
            'status' => GameQueueStatus::Pending,
        ]);
        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $socialGame->id,
            'position' => 2,
            'status' => GameQueueStatus::Pending,
        ]);

        $this->actingAs($user)
            ->get(route('parents.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('parents/index')
                ->has('focus_skills', 1)
                ->where('focus_skills.0.skill_name', 'Cognitive / Matching')
                ->has('recommended_games', 2)
                ->where('recommended_games.0.name', 'Word Builder')
                ->where('recommended_games.1.name', 'Feelings Finder')
            );
    }
}
