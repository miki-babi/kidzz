<?php

namespace App\Services;

use App\Enums\GameQueueStatus;
use App\Models\Game;
use App\Models\User;
use App\Models\UserGameQueue;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;

class UserGameQueueService
{
    public const MIN_PENDING = 3;

    public const RERANK_EVERY_CONTINUE_CYCLES = 3;

    public function __construct(
        private GameRecommendationEngine $recommendationEngine,
        private SkillScoreService $skillScoreService,
    ) {}

    /**
     * Rebuild the pending queue from a full ranked catalog and freeze it as a Continue snapshot.
     * Unseen games stay first; completed games follow (most recent completed last when possible).
     *
     * @param  Collection<int, Game>  $games
     */
    public function generateQueue(User $user, Collection $games): void
    {
        UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Pending)
            ->delete();

        $completedEntries = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Completed)
            ->orderByDesc('completed_at')
            ->orderByDesc('id')
            ->get();

        $completedGameIds = $completedEntries
            ->pluck('game_id')
            ->map(fn (int|string $gameId): int => (int) $gameId)
            ->unique()
            ->values()
            ->all();

        $mostRecentCompletedId = $completedEntries->isNotEmpty()
            ? (int) $completedEntries->first()->game_id
            : null;

        $userScores = $this->skillScoreService->scoresBySkillId($user);

        $rankedAll = $this->recommendationEngine
            ->rankGames($user, $games, $userScores)
            ->values();

        if ($rankedAll->isEmpty()) {
            $this->storeSnapshot($user, []);
            $user->forceFill(['continue_cycles_since_rerank' => 0])->save();

            return;
        }

        $completedIdSet = array_fill_keys($completedGameIds, true);

        $unseen = $rankedAll
            ->reject(fn (Game $game): bool => isset($completedIdSet[(int) $game->id]))
            ->values();

        $completedRanked = $rankedAll
            ->filter(fn (Game $game): bool => isset($completedIdSet[(int) $game->id]))
            ->values();

        if ($mostRecentCompletedId !== null && $completedRanked->isNotEmpty()) {
            $preferred = $completedRanked
                ->reject(fn (Game $game): bool => (int) $game->id === $mostRecentCompletedId)
                ->values();
            $recent = $completedRanked
                ->filter(fn (Game $game): bool => (int) $game->id === $mostRecentCompletedId)
                ->values();
            $completedRanked = $preferred->concat($recent)->values();
        }

        $queuedGames = $unseen->concat($completedRanked)->values();

        // Re-queue completed games as pending for the new Continue cycle.
        UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Completed)
            ->whereIn('game_id', $queuedGames->pluck('id')->all())
            ->delete();

        $this->persistPendingQueue($user, $queuedGames);
        $this->storeSnapshot($user, $queuedGames->pluck('id')->map(fn ($id): int => (int) $id)->all());
        $user->forceFill(['continue_cycles_since_rerank' => 0])->save();
    }

    /**
     * Ensure the user has a pending Continue queue (cold start or empty after drift).
     */
    public function ensurePopulated(User $user): void
    {
        $games = Game::query()
            ->assignable()
            ->orderBy('category')
            ->orderBy('name')
            ->get();

        if ($games->isEmpty()) {
            return;
        }

        $pendingCount = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Pending)
            ->count();

        if ($pendingCount > 0) {
            return;
        }

        $snapshot = $this->snapshotGameIds($user);
        $cycles = (int) ($user->continue_cycles_since_rerank ?? 0);

        if ($snapshot !== [] && $cycles < self::RERANK_EVERY_CONTINUE_CYCLES) {
            $this->refillFromSnapshot($user);

            return;
        }

        $this->generateQueue($user, $games);
    }

    /**
     * After a game is marked completed: if the Continue cycle is empty, refill or rerank.
     */
    public function advanceAfterCompletion(User $user): void
    {
        $pendingCount = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Pending)
            ->count();

        if ($pendingCount > 0) {
            return;
        }

        $user->refresh();
        $cycles = (int) ($user->continue_cycles_since_rerank ?? 0) + 1;

        if ($cycles < self::RERANK_EVERY_CONTINUE_CYCLES) {
            $user->forceFill(['continue_cycles_since_rerank' => $cycles])->save();
            $this->refillFromSnapshot($user);

            return;
        }

        $games = Game::query()
            ->assignable()
            ->orderBy('category')
            ->orderBy('name')
            ->get();

        $this->generateQueue($user, $games);
    }

    /**
     * Re-enqueue the frozen snapshot order without calling rankGames.
     */
    public function refillFromSnapshot(User $user): void
    {
        $snapshotIds = $this->snapshotGameIds($user);

        if ($snapshotIds === []) {
            $games = Game::query()
                ->assignable()
                ->orderBy('category')
                ->orderBy('name')
                ->get();
            $this->generateQueue($user, $games);

            return;
        }

        $gamesById = Game::query()
            ->assignable()
            ->whereIn('id', $snapshotIds)
            ->get()
            ->keyBy('id');

        $ordered = collect($snapshotIds)
            ->map(fn (int $id): ?Game => $gamesById->get($id))
            ->filter()
            ->values();

        if ($ordered->isEmpty()) {
            $games = Game::query()
                ->assignable()
                ->orderBy('category')
                ->orderBy('name')
                ->get();
            $this->generateQueue($user, $games);

            return;
        }

        UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Pending)
            ->delete();

        UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('status', GameQueueStatus::Completed)
            ->whereIn('game_id', $ordered->pluck('id')->all())
            ->delete();

        $this->persistPendingQueue($user, $ordered);
        $this->storeSnapshot(
            $user,
            $ordered->pluck('id')->map(fn ($id): int => (int) $id)->all(),
        );
    }

    public function markCompleted(User $user, Game $game, ?CarbonInterface $completedAt = null): void
    {
        $completedAt ??= now();

        $pending = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->where('game_id', $game->id)
            ->where('status', GameQueueStatus::Pending)
            ->first();

        if ($pending instanceof UserGameQueue) {
            $pending->update([
                'status' => GameQueueStatus::Completed,
                'completed_at' => $completedAt,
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
            'completed_at' => $completedAt,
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

    /**
     * Return up to $limit pending queue games, preferring those that target the given focus skills.
     * Does not regenerate or re-rank the queue.
     *
     * @param  list<int>  $focusSkillIds
     * @return Collection<int, Game>
     */
    public function recommendedGamesForFocus(User $user, array $focusSkillIds = [], int $limit = 3): Collection
    {
        $pendingGames = $this->pendingGames($user);

        if ($pendingGames->isEmpty() || $limit < 1) {
            return collect();
        }

        if ($focusSkillIds === []) {
            return $pendingGames->take($limit)->values();
        }

        $focusSkillIdSet = array_fill_keys($focusSkillIds, true);

        $matching = $pendingGames
            ->filter(fn (Game $game): bool => $this->gameTargetsAnySkill($game, $focusSkillIdSet))
            ->values();

        if ($matching->count() >= $limit) {
            return $matching->take($limit)->values();
        }

        $matchingIds = $matching->pluck('id')->all();

        $fallback = $pendingGames
            ->reject(fn (Game $game): bool => in_array($game->id, $matchingIds, true))
            ->take($limit - $matching->count())
            ->values();

        return $matching->concat($fallback)->values();
    }

    /**
     * @param  Collection<int, Game>  $games
     */
    private function persistPendingQueue(User $user, Collection $games): void
    {
        $position = 0;

        foreach ($games as $game) {
            $position++;

            UserGameQueue::query()->create([
                'user_id' => $user->id,
                'game_id' => $game->id,
                'position' => $position,
                'status' => GameQueueStatus::Pending,
            ]);
        }
    }

    /**
     * @param  list<int>  $gameIds
     */
    private function storeSnapshot(User $user, array $gameIds): void
    {
        $user->forceFill([
            'game_queue_snapshot' => array_values(array_map(
                static fn (int|string $id): int => (int) $id,
                $gameIds,
            )),
        ])->save();
    }

    /**
     * @return list<int>
     */
    private function snapshotGameIds(User $user): array
    {
        $raw = $user->game_queue_snapshot;

        if (! is_array($raw) || $raw === []) {
            return [];
        }

        return array_values(array_map(
            static fn (mixed $id): int => (int) $id,
            $raw,
        ));
    }

    /**
     * @param  array<int, true>  $focusSkillIdSet
     */
    private function gameTargetsAnySkill(Game $game, array $focusSkillIdSet): bool
    {
        $targetSkills = $game->target_skills ?? [];

        if (! is_array($targetSkills) || $targetSkills === []) {
            return false;
        }

        foreach ($targetSkills as $target) {
            if (! is_array($target)) {
                continue;
            }

            $skillId = $target['skill_id'] ?? null;

            if (is_numeric($skillId) && isset($focusSkillIdSet[(int) $skillId])) {
                return true;
            }
        }

        return false;
    }
}
