<?php

namespace App\Services;

use App\Enums\GameQueueStatus;
use App\Models\Game;
use App\Models\User;
use App\Models\UserGameQueue;
use Illuminate\Support\Collection;

class UserGameQueueService
{
    public function __construct(
        private GameRecommendationEngine $recommendationEngine,
        private SkillScoreService $skillScoreService,
    ) {}

    /**
     * Rebuild the pending queue with every eligible game, ordered by recommendation rank.
     *
     * @param  Collection<int, Game>  $games
     */
    public function generateQueue(User $user, Collection $games): void
    {
        UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Pending)
            ->delete();

        $completedGameIds = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Completed)
            ->pluck('game_id')
            ->map(fn (int|string $gameId): int => (int) $gameId)
            ->all();

        $userScores = $this->skillScoreService->scoresBySkillId($user);

        $rankedGames = $this->recommendationEngine->rankGames(
            $user,
            $games,
            $userScores,
            $completedGameIds,
        );

        if ($rankedGames->isEmpty()) {
            UserGameQueue::query()
                ->where('user_id', $user->id)
                ->where('status', GameQueueStatus::Completed)
                ->delete();

            $rankedGames = $this->recommendationEngine->rankGames(
                $user,
                $games,
                $userScores,
            );
        }

        $position = 0;

        foreach ($rankedGames as $game) {
            $position++;

            UserGameQueue::query()->create([
                'user_id' => $user->id,
                'game_id' => $game->id,
                'position' => $position,
                'status' => GameQueueStatus::Pending,
            ]);
        }
    }

    public function markCompleted(User $user, Game $game): void
    {
        $pending = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('game_id', $game->id)
            ->where('status', GameQueueStatus::Pending)
            ->first();

        if ($pending instanceof UserGameQueue) {
            $pending->update([
                'status' => GameQueueStatus::Completed,
                'completed_at' => now(),
            ]);

            return;
        }

        $alreadyCompleted = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('game_id', $game->id)
            ->where('status', GameQueueStatus::Completed)
            ->exists();

        if ($alreadyCompleted) {
            return;
        }

        UserGameQueue::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'position' => 0,
            'status' => GameQueueStatus::Completed,
            'completed_at' => now(),
        ]);
    }

    /**
     * @return array{completed: int, total: int}
     */
    public function queueProgress(User $user): array
    {
        $counts = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->selectRaw('status, COUNT(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $completed = (int) ($counts[GameQueueStatus::Completed->value] ?? 0);
        $pending = (int) ($counts[GameQueueStatus::Pending->value] ?? 0);

        return [
            'completed' => $completed,
            'total' => $completed + $pending,
        ];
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
