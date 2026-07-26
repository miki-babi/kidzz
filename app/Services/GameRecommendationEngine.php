<?php

namespace App\Services;

use App\Enums\GameEngine;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\User;
use App\Rules\NumericRangeString;
use Illuminate\Support\Collection;

class GameRecommendationEngine
{
    public function __construct(
        private ShadingPerformanceProfileService $shadingPerformanceProfileService,
    ) {}

    /**
     * @param  Collection<int, int>  $userScores
     * @param  Collection<int, Game>  $games
     * @param  list<int>  $excludeGameIds
     * @return Collection<int, Game>
     */
    public function rankGames(User $user, Collection $games, Collection $userScores, array $excludeGameIds = []): Collection
    {
        $this->loadPublishedShadingVersions($games);
        $targetLevel = $this->shadingPerformanceProfileService
            ->forUser($user)['target_level'] ?? null;

        return $games
            ->filter(fn (Game $game): bool => $game->status === GameStatus::Active)
            ->reject(fn (Game $game): bool => in_array($game->id, $excludeGameIds, true))
            ->filter(fn (Game $game): bool => $this->isAgeAppropriate($game, $user))
            ->sortByDesc(
                fn (Game $game): float => $this->matchScore(
                    $game,
                    $userScores,
                    $targetLevel,
                ),
            )
            ->values();
    }

    /**
     * @param  Collection<int, int>  $userScores
     */
    public function matchScore(
        Game $game,
        Collection $userScores,
        ?int $shadingTargetLevel = null,
    ): float {
        $targetSkills = $game->target_skills ?? [];

        if (! is_array($targetSkills) || $targetSkills === []) {
            return $this->shadingDifficultyFitBonus(
                $game,
                $shadingTargetLevel,
            );
        }

        $totalFit = 0.0;
        $allInRange = true;

        foreach ($targetSkills as $target) {
            if (! is_array($target)) {
                continue;
            }

            $skillId = $target['skill_id'] ?? null;
            $scoreRange = $target['score_range'] ?? null;

            if (! is_numeric($skillId) || ! NumericRangeString::isValid($scoreRange)) {
                continue;
            }

            [$minimum, $maximum] = array_map(intval(...), explode('-', $scoreRange, 2));
            $userScore = (int) ($userScores[(int) $skillId] ?? 0);

            if ($userScore >= $minimum && $userScore <= $maximum) {
                $rangeSize = max($maximum - $minimum, 1);
                $center = ($minimum + $maximum) / 2;
                $totalFit += 1 - (abs($userScore - $center) / ($rangeSize / 2 + 1));
            } else {
                $allInRange = false;
                $distance = $userScore < $minimum
                    ? $minimum - $userScore
                    : $userScore - $maximum;
                $totalFit -= $distance * 0.1;
            }
        }

        $skillScore = $allInRange ? 1000 + $totalFit : $totalFit;

        return $skillScore
            + $this->shadingDifficultyFitBonus($game, $shadingTargetLevel);
    }

    /**
     * @param  Collection<int, Game>  $games
     */
    private function loadPublishedShadingVersions(Collection $games): void
    {
        $gamesNeedingLoad = $games
            ->filter(
                fn (Game $game): bool => $game->engine === GameEngine::Shading
                    && ! $game->relationLoaded('publishedVersion'),
            );

        if ($gamesNeedingLoad->isEmpty()) {
            return;
        }

        $loaded = Game::query()
            ->whereKey($gamesNeedingLoad->pluck('id')->all())
            ->with('publishedVersion')
            ->get()
            ->keyBy('id');

        foreach ($gamesNeedingLoad as $game) {
            $game->setRelation(
                'publishedVersion',
                $loaded->get($game->id)?->publishedVersion,
            );
        }
    }

    private function shadingDifficultyFitBonus(
        Game $game,
        ?int $targetLevel,
    ): float {
        if (
            $targetLevel === null
            || $game->engine !== GameEngine::Shading
            || $game->publishedVersion === null
        ) {
            return 0.0;
        }

        $difficultyLevel = (int) (
            $game->publishedVersion->difficulty_level
            ?? $game->level?->value
            ?? 1
        );

        return match (abs($targetLevel - $difficultyLevel)) {
            0 => 25.0,
            1 => 10.0,
            default => 0.0,
        };
    }

    private function isAgeAppropriate(Game $game, User $user): bool
    {
        $profile = $user->userProfile()->first();

        if ($profile === null || $profile->age === null) {
            return true;
        }

        $age = (int) $profile->age;

        if ($game->min_age !== null && $age < $game->min_age) {
            return false;
        }

        if ($game->max_age !== null && $age > $game->max_age) {
            return false;
        }

        return true;
    }
}
