<?php

namespace App\Services;

use App\Enums\GameQueueStatus;
use App\Models\Game;
use App\Models\User;
use App\Models\UserGameQueue;
use Illuminate\Support\Collection;

class UserGameQueueService
{
    public const int QUEUE_SIZE = 3;

    public function __construct(
        private GameRecommendationEngine $recommendationEngine,
        private SkillScoreService $skillScoreService,
    ) {}

    /**
     * @param  Collection<int, Game>  $games
     */
    public function generateQueue(User $user, Collection $games): void
    {
        $pendingCount = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Pending)
            ->count();

        if ($pendingCount >= self::QUEUE_SIZE) {
            return;
        }

        $excludeGameIds = $this->excludedGameIds($user);
        $userScores = $this->skillScoreService->scoresBySkillId($user);

        $rankedGames = $this->recommendationEngine->rankGames(
            $user,
            $games,
            $userScores,
            $excludeGameIds,
        );

        $slotsToFill = self::QUEUE_SIZE - $pendingCount;
        $nextPosition = (int) UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Pending)
            ->max('position');

        foreach ($rankedGames->take($slotsToFill) as $game) {
            $nextPosition++;

            UserGameQueue::query()->create([
                'user_id' => $user->id,
                'game_id' => $game->id,
                'position' => $nextPosition,
                'status' => GameQueueStatus::Pending,
            ]);

            $excludeGameIds[] = $game->id;
        }
    }

    public function markCompleted(User $user, Game $game): void
    {
        UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('game_id', $game->id)
            ->where('status', GameQueueStatus::Pending)
            ->update([
                'status' => GameQueueStatus::Completed,
                'completed_at' => now(),
            ]);
    }

    /**
     * @return Collection<int, Game>
     */
    public function pendingGames(User $user): Collection
    {
        return UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Pending)
            ->orderBy('position')
            ->with('game')
            ->get()
            ->pluck('game')
            ->filter();
    }

    /**
     * @return list<int>
     */
    private function excludedGameIds(User $user): array
    {
        return UserGameQueue::query()
            ->where('user_id', $user->id)
            ->pluck('game_id')
            ->all();
    }
}
