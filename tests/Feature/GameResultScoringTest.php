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
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 2,
        ]);

        $playedGame = Game::query()->create([
            'name' => 'Emotion Match',
            'routePath' => 'emotion-match',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '1-2'],
            ],
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 1],
            ],
        ]);

        $nextGame = Game::query()->create([
            'name' => 'Memory Cards',
            'routePath' => 'memory-cards',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '2-3'],
            ],
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 1],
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
            'score' => 3,
        ]);

        $this->assertDatabaseHas('game_scores', [
            'user_id' => $user->id,
            'game_id' => $playedGame->id,
            'score' => 80,
        ]);

        $this->assertDatabaseHas('user_game_queues', [
            'user_id' => $user->id,
            'game_id' => $playedGame->id,
            'status' => GameQueueStatus::Pending->value,
        ]);

        $this->assertDatabaseHas('user_game_queues', [
            'user_id' => $user->id,
            'game_id' => $nextGame->id,
            'status' => GameQueueStatus::Pending->value,
        ]);

        $this->assertSame(
            2,
            UserGameQueue::query()
                ->where('user_id', $user->id)
                ->where('status', GameQueueStatus::Pending)
                ->count(),
        );

        $this->assertSame(
            0,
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
            'score_before' => 2,
            'score_after' => 3,
            'delta' => 1,
        ]);
    }

    public function test_game_result_queues_all_remaining_eligible_games_by_rank(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication-full-queue',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 2,
        ]);

        $playedGame = Game::query()->create([
            'name' => 'Played First',
            'routePath' => 'played-first',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '1-2'],
            ],
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 1],
            ],
        ]);

        $bestFit = Game::query()->create([
            'name' => 'Best Fit',
            'routePath' => 'best-fit',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '2-3'],
            ],
        ]);

        $weakerFit = Game::query()->create([
            'name' => 'Weaker Fit',
            'routePath' => 'weaker-fit',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '0-1'],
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

        $this->assertCount(3, $pending);
        $this->assertSame($bestFit->id, $pending[0]->game_id);
        $this->assertSame($weakerFit->id, $pending[1]->game_id);
        $this->assertSame($playedGame->id, $pending[2]->game_id);
        $this->assertSame(
            0,
            UserGameQueue::query()
                ->where('user_id', $user->id)
                ->where('status', GameQueueStatus::Completed)
                ->count(),
        );
    }

    public function test_game_result_keeps_remaining_pending_without_reshuffle_mid_cycle(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication-floor',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 2,
        ]);

        $olderCompleted = Game::query()->create([
            'name' => 'Older Completed',
            'routePath' => 'older-completed',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '0-1'],
            ],
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 1],
            ],
        ]);

        $recentCompleted = Game::query()->create([
            'name' => 'Recent Completed',
            'routePath' => 'recent-completed',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '0-1'],
            ],
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 1],
            ],
        ]);

        $aboutToPlay = Game::query()->create([
            'name' => 'About To Play',
            'routePath' => 'about-to-play',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '1-2'],
            ],
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 1],
            ],
        ]);

        $remainingUnseen = Game::query()->create([
            'name' => 'Remaining Unseen',
            'routePath' => 'remaining-unseen',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '2-3'],
            ],
        ]);

        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $olderCompleted->id,
            'position' => 1,
            'status' => GameQueueStatus::Completed,
            'completed_at' => now()->subMinutes(10),
        ]);
        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $recentCompleted->id,
            'position' => 2,
            'status' => GameQueueStatus::Completed,
            'completed_at' => now()->subMinutes(5),
        ]);
        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $aboutToPlay->id,
            'position' => 1,
            'status' => GameQueueStatus::Pending,
        ]);
        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $remainingUnseen->id,
            'position' => 2,
            'status' => GameQueueStatus::Pending,
        ]);

        $user->forceFill([
            'game_queue_snapshot' => [$aboutToPlay->id, $remainingUnseen->id],
            'continue_cycles_since_rerank' => 0,
        ])->save();

        $this->actingAs($user)
            ->from(route('games.show', $aboutToPlay))
            ->post(route('games.result.store', $aboutToPlay), [
                'score' => 100,
                'duration' => 40,
            ])
            ->assertRedirect(route('games.show', $aboutToPlay))
            ->assertInertiaFlash('next_game_route', 'remaining-unseen');

        $pending = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Pending)
            ->orderBy('position')
            ->get();

        $this->assertCount(1, $pending);
        $this->assertSame($remainingUnseen->id, $pending[0]->game_id);
        $this->assertDatabaseHas('user_game_queues', [
            'user_id' => $user->id,
            'game_id' => $aboutToPlay->id,
            'status' => GameQueueStatus::Completed->value,
        ]);
        $this->assertSame(0, $user->fresh()->continue_cycles_since_rerank);
    }

    public function test_catalog_visit_refills_from_snapshot_when_pending_is_empty(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention-top-up',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 2,
        ]);

        $games = collect(range(1, 7))->map(function (int $number) use ($skill): Game {
            return Game::query()->create([
                'name' => "Game {$number}",
                'routePath' => "game-{$number}",
                'status' => GameStatus::Active,
                'available_on_web' => true,
                'available_on_mobile' => true,
                'target_skills' => [
                    ['skill_id' => $skill->id, 'score_range' => '1-3'],
                ],
            ]);
        });

        foreach ($games as $index => $game) {
            UserGameQueue::query()->create([
                'user_id' => $user->id,
                'game_id' => $game->id,
                'position' => $index + 1,
                'status' => GameQueueStatus::Completed,
                'completed_at' => now()->subMinutes(7 - $index),
            ]);
        }

        $snapshotIds = $games->pluck('id')->map(fn ($id): int => (int) $id)->all();
        $user->forceFill([
            'game_queue_snapshot' => $snapshotIds,
            'continue_cycles_since_rerank' => 1,
        ])->save();

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk();

        $pending = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Pending)
            ->orderBy('position')
            ->get();

        $this->assertCount(7, $pending);
        $this->assertSame($snapshotIds, $pending->pluck('game_id')->map(fn ($id): int => (int) $id)->all());
        $this->assertSame(1, $user->fresh()->continue_cycles_since_rerank);
    }

    public function test_continue_cycle_refills_snapshot_twice_then_reranks_on_third(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication-cycles',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 2,
        ]);

        $first = Game::query()->create([
            'name' => 'Cycle First',
            'routePath' => 'cycle-first',
            'status' => GameStatus::Active,
            'available_on_web' => true,
            'available_on_mobile' => true,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '2-3'],
            ],
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 1],
            ],
        ]);

        $second = Game::query()->create([
            'name' => 'Cycle Second',
            'routePath' => 'cycle-second',
            'status' => GameStatus::Active,
            'available_on_web' => true,
            'available_on_mobile' => true,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '0-1'],
            ],
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 1],
            ],
        ]);

        $snapshot = [$first->id, $second->id];
        $user->forceFill([
            'game_queue_snapshot' => $snapshot,
            'continue_cycles_since_rerank' => 0,
        ])->save();

        foreach ($snapshot as $index => $gameId) {
            UserGameQueue::query()->create([
                'user_id' => $user->id,
                'game_id' => $gameId,
                'position' => $index + 1,
                'status' => GameQueueStatus::Pending,
            ]);
        }

        $complete = function (Game $game) use ($user): void {
            $this->actingAs($user)
                ->from(route('games.show', $game))
                ->post(route('games.result.store', $game), [
                    'score' => 100,
                    'duration' => 30,
                ])
                ->assertRedirect(route('games.show', $game));
        };

        // Cycle 1
        $complete($first);
        $complete($second);
        $user->refresh();
        $this->assertSame(1, $user->continue_cycles_since_rerank);
        $pending = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Pending)
            ->orderBy('position')
            ->pluck('game_id')
            ->map(fn ($id): int => (int) $id)
            ->all();
        $this->assertSame($snapshot, $pending);

        // Cycle 2
        $complete($first);
        $complete($second);
        $user->refresh();
        $this->assertSame(2, $user->continue_cycles_since_rerank);
        $pending = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Pending)
            ->orderBy('position')
            ->pluck('game_id')
            ->map(fn ($id): int => (int) $id)
            ->all();
        $this->assertSame($snapshot, $pending);

        // Cycle 3 → rerank (cycles reset to 0)
        $complete($first);
        $complete($second);
        $user->refresh();
        $this->assertSame(0, $user->continue_cycles_since_rerank);
        $pending = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Pending)
            ->orderBy('position')
            ->get();
        $this->assertCount(2, $pending);
        $this->assertNotEmpty($user->game_queue_snapshot);
    }

    public function test_game_result_refills_queue_when_all_games_were_already_seen(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 2,
        ]);

        $game = Game::query()->create([
            'name' => 'Tap Star',
            'routePath' => 'tap-star',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '1-3'],
            ],
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 1],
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
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 2,
        ]);

        $game = Game::query()->create([
            'name' => 'Tap Star',
            'routePath' => 'tap-star',
            'status' => GameStatus::Active,
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 1],
            ],
            'hint_penalty_threshold' => 2,
            'retry_penalty_threshold' => 3,
            'score_regression' => 1,
            'skill_regressions' => [
                ['skill_id' => $skill->id, 'regression' => 1],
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
            'score' => 0,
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
            'score_before' => 2,
            'score_after' => 3,
            'delta' => 1,
        ]);

        $this->assertDatabaseHas('skill_score_histories', [
            'game_history_id' => $history->id,
            'skill_id' => $skill->id,
            'event_type' => SkillScoreEventType::Regression->value,
            'score_before' => 3,
            'score_after' => 0,
            'delta' => -3,
        ]);
    }

    public function test_game_result_records_history_for_multiple_skills(): void
    {
        $user = User::factory()->create(['onboarded' => true]);

        $skillA = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        $skillB = Skill::query()->create([
            'name' => 'Cognitive / Matching',
            'slug' => 'matching',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skillA->id,
            'score' => 1,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skillB->id,
            'score' => 1,
        ]);

        $game = Game::query()->create([
            'name' => 'Multi Skill Game',
            'routePath' => 'multi-skill',
            'status' => GameStatus::Active,
            'skill_awards' => [
                ['skill_id' => $skillA->id, 'award' => 1],
                ['skill_id' => $skillB->id, 'award' => 1],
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
            'score_before' => 1,
            'score_after' => 2,
            'delta' => 1,
        ]);

        $this->assertDatabaseHas('skill_score_histories', [
            'game_history_id' => $history->id,
            'skill_id' => $skillB->id,
            'score_before' => 1,
            'score_after' => 2,
            'delta' => 1,
        ]);
    }

    public function test_regression_does_not_drop_skill_score_below_zero(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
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
