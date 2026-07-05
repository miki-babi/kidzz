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
        $queueEntries = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->get()
            ->keyBy('game_id');

        $pendingCount = $queueEntries
            ->filter(fn (UserGameQueue $entry): bool => $entry->status === GameQueueStatus::Pending)
            ->count();

        if ($pendingCount >= self::QUEUE_SIZE) {
            return;
        }

        $allQueuedGameIds = $queueEntries
            ->keys()
            ->map(fn (int|string $gameId): int => (int) $gameId)
            ->all();
        $pendingGameIds = $queueEntries
            ->filter(fn (UserGameQueue $entry): bool => $entry->status === GameQueueStatus::Pending)
            ->keys()
            ->map(fn (int|string $gameId): int => (int) $gameId)
            ->all();
        $userScores = $this->skillScoreService->scoresBySkillId($user);
        $slotsToFill = self::QUEUE_SIZE - $pendingCount;
        $nextPosition = (int) UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Pending)
            ->max('position');

        $rankedGames = $this->recommendationEngine->rankGames(
            $user,
            $games,
            $userScores,
            $allQueuedGameIds,
        );

        if ($rankedGames->isEmpty()) {
            $rankedGames = $this->recommendationEngine->rankGames(
                $user,
                $games,
                $userScores,
                $pendingGameIds,
            );
        }

        foreach ($rankedGames->take($slotsToFill) as $game) {
            $nextPosition++;

            $existingEntry = $queueEntries->get($game->id);

            if ($existingEntry instanceof UserGameQueue) {
                $existingEntry->update([
                    'position' => $nextPosition,
                    'status' => GameQueueStatus::Pending,
                    'completed_at' => null,
                ]);

                continue;
            }

            UserGameQueue::query()->create([
                'user_id' => $user->id,
                'game_id' => $game->id,
                'position' => $nextPosition,
                'status' => GameQueueStatus::Pending,
            ]);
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

    public function firstPendingGame(User $user): ?Game
    {
        return $this->pendingGames($user)->first();
    }
}
