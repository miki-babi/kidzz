<?php

namespace App\Support;

use App\Models\Game;
use App\Models\User;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Collection;

/**
 * Builds the per-user game results payload shared by the web Inertia
 * `games/results` page and the mobile `/api/games/results` endpoint so both
 * surfaces stay in lockstep.
 */
class GameResultsPayload
{
    /**
     * @return list<array{
     *     category: string|null,
     *     games: list<array<string, mixed>>
     * }>
     */
    public static function forUser(User $user): array
    {
        $games = Game::query()
            ->with([
                'gameScores' => function (HasMany $query) use ($user): void {
                    $query->where('user_id', $user->id);
                },
                'gameHistories' => function (HasMany $query) use ($user): void {
                    $query->where('user_id', $user->id)
                        ->orderBy('played_at', 'desc')
                        ->with(['skillScoreHistories.skill']);
                },
            ])
            ->get();

        return $games
            ->groupBy('category')
            ->map(function (Collection $games, ?string $category): array {
                return [
                    'category' => $category,
                    'games' => $games->map(fn (Game $game): array => self::gameEntry($game))->values()->all(),
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private static function gameEntry(Game $game): array
    {
        $score = $game->gameScores->first();
        $histories = $game->gameHistories;

        return [
            'id' => $game->id,
            'name' => $game->name,
            'routePath' => $game->routePath,
            'imagePath' => $game->thumbnail,
            'best_score' => $score ? $score->score : null,
            'times_played' => $histories->count(),
            'last_played' => $histories->first()?->played_at,
            'total_duration' => $histories->sum('duration'),
            'play_history' => $histories->map(fn ($history): array => self::historyEntry($history))->values()->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function historyEntry($history): array
    {
        return [
            'id' => $history->id,
            'played_at' => $history->played_at,
            'duration' => $history->duration,
            'session_score' => $history->session_score,
            'hint_count' => $history->hint_count,
            'retry_count' => $history->retry_count,
            'regression_applied' => $history->regression_applied,
            'skill_changes' => $history->skillScoreHistories
                ->map(fn ($entry): array => [
                    'skill_id' => $entry->skill_id,
                    'skill_name' => $entry->skill?->name,
                    'event_type' => $entry->event_type->value,
                    'score_before' => $entry->score_before,
                    'score_after' => $entry->score_after,
                    'delta' => $entry->delta,
                ])
                ->values()
                ->all(),
        ];
    }
}
