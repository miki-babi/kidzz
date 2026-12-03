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
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class GameResultsHistoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_results_page_includes_play_history_with_skill_changes(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $skill = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        $game = Game::query()->create([
            'name' => 'Emotion Match',
            'routePath' => 'emotions',
            'category' => 'Social',
            'status' => GameStatus::Active,
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 1],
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
            'regression_applied' => 0,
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
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 3,
        ]);

        $this->actingAs($user)
            ->get(route('games.results'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/results')
                ->has('results', 1)
                ->where('results.0.category', 'Social')
                ->has('results.0.games', 1)
                ->where('results.0.games.0.name', 'Emotion Match')
                ->where('results.0.games.0.best_score', 80)
                ->where('results.0.games.0.times_played', 1)
                ->has('results.0.games.0.play_history', 1)
                ->where('results.0.games.0.play_history.0.session_score', 80)
                ->where('results.0.games.0.play_history.0.hint_count', 1)
                ->where('results.0.games.0.play_history.0.retry_count', 2)
                ->has('results.0.games.0.play_history.0.skill_changes', 1)
                ->where('results.0.games.0.play_history.0.skill_changes.0.skill_name', 'Communication')
                ->where('results.0.games.0.play_history.0.skill_changes.0.score_before', 2)
                ->where('results.0.games.0.play_history.0.skill_changes.0.score_after', 3)
                ->where('results.0.games.0.play_history.0.skill_changes.0.delta', 1)
            );
    }

    public function test_results_page_scopes_history_to_authenticated_user(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $otherUser = User::factory()->create(['onboarded' => true]);

        $game = Game::query()->create([
            'name' => 'Tap Star',
            'routePath' => 'tap-star',
            'category' => 'Motor',
            'status' => GameStatus::Active,
        ]);

        GameScore::query()->create([
            'user_id' => $otherUser->id,
            'game_id' => $game->id,
            'score' => 95,
        ]);

        GameHistory::query()->create([
            'user_id' => $otherUser->id,
            'game_id' => $game->id,
            'game_score_id' => GameScore::query()->where('user_id', $otherUser->id)->value('id'),
            'played_at' => now(),
            'duration' => 45,
            'session_score' => 95,
        ]);

        $this->actingAs($user)
            ->get(route('games.results'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/results')
                ->has('results', 1)
                ->has('results.0.games', 1)
                ->where('results.0.games.0.times_played', 0)
                ->where('results.0.games.0.best_score', null)
                ->where('results.0.games.0.play_history', [])
            );
    }
}
