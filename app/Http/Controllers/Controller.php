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
    protected function gameCatalogPayload(Collection $games, ?User $user = null): array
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
            ->map(function (array $game): array {
                return [
                    ...$game,
                    'is_free' => true,
                    'is_locked' => false,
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
                ->values();
        }

        $queueService = app(UserGameQueueService::class);
        $availableGameIds = $games->modelKeys();
        $allPendingGames = $queueService->pendingGames($user);
        $pendingGames = $allPendingGames
            ->filter(
                fn (Game $game): bool => in_array($game->id, $availableGameIds, true),
            )
            ->values();

        if ($allPendingGames->isEmpty()) {
            $queueService->generateQueue(
                $user,
                Game::query()
                    ->assignable()
                    ->orderBy('category')
                    ->orderBy('name')
                    ->get(),
            );
            $pendingGames = $queueService->pendingGames($user)
                ->filter(
                    fn (Game $game): bool => in_array($game->id, $availableGameIds, true),
                )
                ->values();
        }

        if ($pendingGames->isNotEmpty()) {
            return $pendingGames->values();
        }

        $userScores = app(SkillScoreService::class)->scoresBySkillId($user);

        return app(GameRecommendationEngine::class)
            ->rankGames($user, $games, $userScores)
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
            'engine' => $game->engine?->value,
            'status' => $game->status?->value,
            'imagePath' => $game->thumbnail,
            'has_hints' => true,
            'hints_count' => max($hintsCount, 1),
            'hint_used' => $hintUsed,
        ];
    }
}
