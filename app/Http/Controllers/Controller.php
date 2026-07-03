<?php

namespace App\Http\Controllers;

use App\Models\Game;
use App\Models\GameScore;
use App\Models\User;
use App\Services\GameRecommendationEngine;
use App\Services\SkillScoreService;
use App\Services\UserGameQueueService;
use Illuminate\Support\Collection;

abstract class Controller
{
    /**
     * @param  Collection<int, Game>  $games
     * @return array{games: Collection<int, array<string, mixed>>, recommended_game_ids: array<int, int>}
     */
    protected function gameCatalogPayload(Collection $games, bool $hasActiveAccount, ?User $user = null, int $freeGamesLimit = 2): array
    {
        $orderedGames = $games->values();
        $recommendedGames = $this->resolveRecommendedGames($orderedGames, $user);

        $recommendedGameIds = $recommendedGames->pluck('id')->all();

        $remainingGames = $orderedGames
            ->reject(fn (Game $game): bool => in_array($game->id, $recommendedGameIds, true))
            ->values();

        $catalog = $recommendedGames
            ->map(fn (Game $game): array => $this->gameCardPayload($game, 'Recommended', $user))
            ->concat($remainingGames->map(fn (Game $game): array => $this->gameCardPayload($game, $game->category ?? 'Other', $user)))
            ->values()
            ->map(function (array $game, int $index) use ($hasActiveAccount, $freeGamesLimit): array {
                return [
                    ...$game,
                    'is_free' => $hasActiveAccount || $index < $freeGamesLimit,
                    'is_locked' => ! $hasActiveAccount && $index >= $freeGamesLimit,
                ];
            });

        return [
            'games' => $catalog,
            'recommended_game_ids' => $recommendedGameIds,
        ];
    }

    /**
     * @param  Collection<int, Game>  $games
     * @return Collection<int, Game>
     */
    private function resolveRecommendedGames(Collection $games, ?User $user): Collection
    {
        if ($user === null) {
            return $games
                ->sortBy(fn (Game $game): int => crc32($game->routePath ?: (string) $game->id))
                ->take(UserGameQueueService::QUEUE_SIZE)
                ->values();
        }

        $queueService = app(UserGameQueueService::class);
        $pendingGames = $queueService->pendingGames($user);

        if ($pendingGames->isEmpty()) {
            $queueService->generateQueue($user, $games);
            $pendingGames = $queueService->pendingGames($user);
        }

        if ($pendingGames->isNotEmpty()) {
            return $pendingGames->take(UserGameQueueService::QUEUE_SIZE)->values();
        }

        $userScores = app(SkillScoreService::class)->scoresBySkillId($user);

        return app(GameRecommendationEngine::class)
            ->rankGames($user, $games, $userScores)
            ->take(UserGameQueueService::QUEUE_SIZE)
            ->values();
    }

    /**
     * @return array<string, mixed>
     */
    private function gameCardPayload(Game $game, string $category, ?User $user = null): array
    {
        $hints = is_array($game->hints) ? $game->hints : [];
        $hintsCount = count($hints);

        $hintUsed = false;

        if ($user !== null) {
            $hintUsed = (bool) GameScore::query()
                ->where('user_id', $user->id)
                ->where('game_id', $game->id)
                ->value('hint_used');
        }

        return [
            'id' => $game->id,
            'name' => $game->name,
            'description' => $game->description,
            'category' => $category,
            'routePath' => $game->routePath,
            'imagePath' => $game->thumbnail,
            'has_hints' => true,
            'hints_count' => max($hintsCount, 1),
            'hint_used' => $hintUsed,
        ];
    }
}
