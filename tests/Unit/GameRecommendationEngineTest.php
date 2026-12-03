<?php

namespace Tests\Unit;

use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\Skill;
use App\Models\User;
use App\Services\GameRecommendationEngine;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Collection;
use Tests\TestCase;

class GameRecommendationEngineTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_ranks_games_with_in_range_skills_higher_than_out_of_range(): void
    {
        $user = User::factory()->create();
        $skill = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        $matchingGame = Game::query()->create([
            'name' => 'Matching Game',
            'routePath' => 'matching-game',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '1-2'],
            ],
        ]);

        $nonMatchingGame = Game::query()->create([
            'name' => 'Hard Game',
            'routePath' => 'hard-game',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '3-3'],
            ],
        ]);

        $userScores = collect([$skill->id => 2]);
        $engine = app(GameRecommendationEngine::class);

        $ranked = $engine->rankGames($user, collect([$nonMatchingGame, $matchingGame]), $userScores);

        $this->assertSame($matchingGame->id, $ranked->first()->id);
    }

    public function test_it_excludes_inactive_games_and_specified_game_ids(): void
    {
        $user = User::factory()->create();
        $skill = Skill::query()->create([
            'name' => 'Cognitive / Matching',
            'slug' => 'matching',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        $activeGame = Game::query()->create([
            'name' => 'Active Game',
            'routePath' => 'active-game',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '0-2'],
            ],
        ]);

        Game::query()->create([
            'name' => 'Draft Game',
            'routePath' => 'draft-game',
            'status' => GameStatus::Draft,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '0-2'],
            ],
        ]);

        $engine = app(GameRecommendationEngine::class);
        $userScores = collect([$skill->id => 1]);

        $ranked = $engine->rankGames(
            $user,
            Game::query()->get(),
            $userScores,
            excludeGameIds: [$activeGame->id],
        );

        $this->assertCount(0, $ranked);
    }

    public function test_match_score_returns_zero_for_games_without_target_skills(): void
    {
        $game = Game::query()->create([
            'name' => 'Untargeted',
            'routePath' => 'untargeted',
            'status' => GameStatus::Active,
        ]);

        $engine = app(GameRecommendationEngine::class);

        $this->assertSame(0.0, $engine->matchScore($game, new Collection));
    }
}
