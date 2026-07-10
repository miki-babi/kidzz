<?php

namespace Tests\Feature;

use App\Enums\GameQueueStatus;
use App\Enums\GameStatus;
use App\Enums\SkillScoreEventType;
use App\Models\Game;
use App\Models\GameHistory;
use App\Models\Score;
use App\Models\Skill;
use App\Models\SkillScoreHistory;
use App\Models\User;
use App\Models\UserGameQueue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GameResultScoringTest extends TestCase
{
    use RefreshDatabase;

    public function test_game_result_applies_scaled_awards_and_refreshes_queue(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication',
            'category' => 'Communication',
            'is_active' => true,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 50,
        ]);

        $playedGame = Game::query()->create([
            'name' => 'Emotion Match',
            'routePath' => 'emotion-match',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '40-60'],
            ],
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 10],
            ],
        ]);

        $nextGame = Game::query()->create([
            'name' => 'Memory Cards',
            'routePath' => 'memory-cards',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '50-70'],
            ],
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 5],
            ],
        ]);

        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $playedGame->id,
            'position' => 1,
            'status' => GameQueueStatus::Pending,
        ]);

        $this->actingAs($user)
            ->from(route('games.show', $playedGame))
            ->post(route('games.result.store', $playedGame), [
                'score' => 80,
                'duration' => 120,
            ])
            ->assertRedirect(route('games.show', $playedGame))
            ->assertInertiaFlash('next_game_route', 'memory-cards');

        $this->assertDatabaseHas('scores', [
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 58,
        ]);

        $this->assertDatabaseHas('game_scores', [
            'user_id' => $user->id,
            'game_id' => $playedGame->id,
            'score' => 80,
        ]);

        $this->assertDatabaseHas('user_game_queues', [
            'user_id' => $user->id,
            'game_id' => $playedGame->id,
            'status' => GameQueueStatus::Completed->value,
        ]);

        $this->assertDatabaseHas('user_game_queues', [
            'user_id' => $user->id,
            'game_id' => $nextGame->id,
            'status' => GameQueueStatus::Pending->value,
        ]);

        $this->assertSame(
            1,
            UserGameQueue::query()
                ->where('user_id', $user->id)
                ->where('status', GameQueueStatus::Pending)
                ->count(),
        );

        $this->assertSame(
            1,
            UserGameQueue::query()
                ->where('user_id', $user->id)
                ->where('status', GameQueueStatus::Completed)
                ->count(),
        );

        $history = GameHistory::query()->where('user_id', $user->id)->first();

        $this->assertNotNull($history);
        $this->assertSame(80, $history->session_score);
        $this->assertSame(120, $history->duration);

        $this->assertDatabaseHas('skill_score_histories', [
            'user_id' => $user->id,
            'game_id' => $playedGame->id,
            'game_history_id' => $history->id,
            'skill_id' => $skill->id,
            'event_type' => SkillScoreEventType::Award->value,
            'score_before' => 50,
            'score_after' => 58,
            'delta' => 8,
        ]);
    }

    public function test_game_result_queues_all_remaining_eligible_games_by_rank(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication-full-queue',
            'category' => 'Communication',
            'is_active' => true,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 55,
        ]);

        $playedGame = Game::query()->create([
            'name' => 'Played First',
            'routePath' => 'played-first',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '50-60'],
            ],
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 5],
            ],
        ]);

        $bestFit = Game::query()->create([
            'name' => 'Best Fit',
            'routePath' => 'best-fit',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '50-60'],
            ],
        ]);

        $weakerFit = Game::query()->create([
            'name' => 'Weaker Fit',
            'routePath' => 'weaker-fit',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '80-90'],
            ],
        ]);

        $this->actingAs($user)
            ->from(route('games.show', $playedGame))
            ->post(route('games.result.store', $playedGame), [
                'score' => 100,
                'duration' => 60,
            ])
            ->assertRedirect(route('games.show', $playedGame))
            ->assertInertiaFlash('next_game_route', 'best-fit');

        $pending = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Pending)
            ->orderBy('position')
            ->get();

        $this->assertCount(2, $pending);
        $this->assertSame($bestFit->id, $pending[0]->game_id);
        $this->assertSame($weakerFit->id, $pending[1]->game_id);
        $this->assertDatabaseHas('user_game_queues', [
            'user_id' => $user->id,
            'game_id' => $playedGame->id,
            'status' => GameQueueStatus::Completed->value,
        ]);
    }

    public function test_game_result_refills_queue_when_all_games_were_already_seen(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention',
            'category' => 'Cognitive',
            'is_active' => true,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 50,
        ]);

        $game = Game::query()->create([
            'name' => 'Tap Star',
            'routePath' => 'tap-star',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '40-70'],
            ],
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 5],
            ],
        ]);

        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'position' => 1,
            'status' => GameQueueStatus::Pending,
        ]);

        $this->actingAs($user)
            ->from(route('games.show', $game))
            ->post(route('games.result.store', $game), [
                'score' => 100,
                'duration' => 45,
            ])
            ->assertRedirect(route('games.show', $game))
            ->assertInertiaFlash('next_game_route', 'tap-star');

        $this->assertDatabaseHas('user_game_queues', [
            'user_id' => $user->id,
            'game_id' => $game->id,
            'status' => GameQueueStatus::Pending->value,
        ]);
    }

    public function test_game_result_applies_regression_to_score_and_skill_points(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention',
            'category' => 'Cognitive',
            'is_active' => true,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 50,
        ]);

        $game = Game::query()->create([
            'name' => 'Tap Star',
            'routePath' => 'tap-star',
            'status' => GameStatus::Active,
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 10],
            ],
            'hint_penalty_threshold' => 2,
            'retry_penalty_threshold' => 3,
            'score_regression' => 1,
            'skill_regressions' => [
                ['skill_id' => $skill->id, 'regression' => 2],
            ],
        ]);

        $this->actingAs($user)
            ->post(route('games.result.store', $game), [
                'score' => 80,
                'duration' => 120,
                'hint_count' => 4,
                'retry_count' => 3,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('game_scores', [
            'user_id' => $user->id,
            'game_id' => $game->id,
            'score' => 77,
            'hint_count' => 4,
            'retry_count' => 3,
            'regression_applied' => 3,
            'hint_used' => true,
        ]);

        $this->assertDatabaseHas('scores', [
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 52,
        ]);

        $history = GameHistory::query()->where('user_id', $user->id)->first();

        $this->assertNotNull($history);
        $this->assertSame(77, $history->session_score);
        $this->assertSame(4, $history->hint_count);
        $this->assertSame(3, $history->retry_count);
        $this->assertSame(3, $history->regression_applied);

        $this->assertSame(2, SkillScoreHistory::query()->where('game_history_id', $history->id)->count());

        $this->assertDatabaseHas('skill_score_histories', [
            'game_history_id' => $history->id,
            'skill_id' => $skill->id,
            'event_type' => SkillScoreEventType::Award->value,
            'score_before' => 50,
            'score_after' => 58,
            'delta' => 8,
        ]);

        $this->assertDatabaseHas('skill_score_histories', [
            'game_history_id' => $history->id,
            'skill_id' => $skill->id,
            'event_type' => SkillScoreEventType::Regression->value,
            'score_before' => 58,
            'score_after' => 52,
            'delta' => -6,
        ]);
    }

    public function test_game_result_records_history_for_multiple_skills(): void
    {
        $user = User::factory()->create(['onboarded' => true]);

        $skillA = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication',
            'category' => 'Communication',
            'is_active' => true,
        ]);

        $skillB = Skill::query()->create([
            'name' => 'Memory',
            'slug' => 'memory',
            'category' => 'Cognitive',
            'is_active' => true,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skillA->id,
            'score' => 40,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skillB->id,
            'score' => 30,
        ]);

        $game = Game::query()->create([
            'name' => 'Multi Skill Game',
            'routePath' => 'multi-skill',
            'status' => GameStatus::Active,
            'skill_awards' => [
                ['skill_id' => $skillA->id, 'award' => 20],
                ['skill_id' => $skillB->id, 'award' => 10],
            ],
        ]);

        $this->actingAs($user)
            ->post(route('games.result.store', $game), [
                'score' => 100,
                'duration' => 60,
            ])
            ->assertRedirect();

        $history = GameHistory::query()->where('user_id', $user->id)->first();

        $this->assertNotNull($history);
        $this->assertSame(2, SkillScoreHistory::query()->where('game_history_id', $history->id)->count());

        $this->assertDatabaseHas('skill_score_histories', [
            'game_history_id' => $history->id,
            'skill_id' => $skillA->id,
            'score_before' => 40,
            'score_after' => 60,
            'delta' => 20,
        ]);

        $this->assertDatabaseHas('skill_score_histories', [
            'game_history_id' => $history->id,
            'skill_id' => $skillB->id,
            'score_before' => 30,
            'score_after' => 40,
            'delta' => 10,
        ]);
    }

    public function test_regression_does_not_drop_skill_score_below_zero(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Focus',
            'slug' => 'focus',
            'category' => 'Cognitive',
            'is_active' => true,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 3,
        ]);

        $game = Game::query()->create([
            'name' => 'Heavy Penalty',
            'routePath' => 'heavy-penalty',
            'status' => GameStatus::Active,
            'hint_penalty_threshold' => 1,
            'retry_penalty_threshold' => 1,
            'score_regression' => 0,
            'skill_regressions' => [
                ['skill_id' => $skill->id, 'regression' => 5],
            ],
        ]);

        $this->actingAs($user)
            ->post(route('games.result.store', $game), [
                'score' => 100,
                'duration' => 30,
                'hint_count' => 2,
                'retry_count' => 2,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('scores', [
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 0,
        ]);

        $history = GameHistory::query()->where('user_id', $user->id)->first();

        $this->assertDatabaseHas('skill_score_histories', [
            'game_history_id' => $history->id,
            'skill_id' => $skill->id,
            'event_type' => SkillScoreEventType::Regression->value,
            'score_before' => 3,
            'score_after' => 0,
            'delta' => -3,
        ]);
    }
}
