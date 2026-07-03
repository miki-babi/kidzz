<?php

namespace App\Services;

use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\User;
use App\Rules\NumericRangeString;
use Illuminate\Support\Collection;

class GameRecommendationEngine
{
    /**
     * @param  Collection<int, int>  $userScores
     * @param  Collection<int, Game>  $games
     * @param  list<int>  $excludeGameIds
     * @return Collection<int, Game>
     */
    public function rankGames(User $user, Collection $games, Collection $userScores, array $excludeGameIds = []): Collection
    {
        return $games
            ->filter(fn (Game $game): bool => $game->status === GameStatus::Active)
            ->reject(fn (Game $game): bool => in_array($game->id, $excludeGameIds, true))
            ->filter(fn (Game $game): bool => $this->isAgeAppropriate($game, $user))
            ->sortByDesc(fn (Game $game): float => $this->matchScore($game, $userScores))
            ->values();
    }

    /**
     * @param  Collection<int, int>  $userScores
     */
    public function matchScore(Game $game, Collection $userScores): float
    {
        $targetSkills = $game->target_skills ?? [];

        if (! is_array($targetSkills) || $targetSkills === []) {
            return 0.0;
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

        return $allInRange ? 1000 + $totalFit : $totalFit;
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
