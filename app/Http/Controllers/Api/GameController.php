<?php

namespace App\Http\Controllers\Api;

use App\Actions\Games\CompleteGameSession;
use App\Enums\GameEngine;
use App\Http\Controllers\Controller;
use App\Models\Game;
use App\Models\GameHistory;
use App\Models\GameScore;
use App\Models\PaymentTracking;
use App\Services\UserGameQueueService;
use App\Support\EmotionsConfigPresenter;
use App\Support\MatchingConfigPresenter;
use App\Support\ShadingConfigPresenter;
use App\Support\VoiceConfigPresenter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Carbon;

class GameController extends Controller
{
    public function __construct(
        private CompleteGameSession $completeGameSession,
        private UserGameQueueService $userGameQueueService,
    ) {}

    /**
     * Return the playable game catalog for the mobile app.
     */
    public function index(Request $request): JsonResponse
    {
        $games = Game::query()
            ->playable()
            ->with('publishedVersion')
            ->orderBy('category')
            ->orderBy('name')
            ->get();

        $user = $request->user();
        $hasActiveAccount = $user !== null
            && PaymentTracking::query()
                ->where('user_id', $user->id)
                ->where('plan_type', 'premium')
                ->where('is_active', true)
                ->exists();

        return response()->json([
            'has_active_account' => $hasActiveAccount,
            'games' => $games->map(fn (Game $game): array => $this->gamePayload($game)),
        ]);
    }

    /**
     * Return play data for a single game (keyed by routePath).
     */
    public function show(Game $game): JsonResponse
    {
        $engine = $game->engine ?? GameEngine::React;
        $publishedShadingVersion = $engine === GameEngine::Shading
            ? $game->publishedVersion()->first()
            : null;
        $shading = $engine === GameEngine::Shading
            ? ShadingConfigPresenter::toPlayPayload($publishedShadingVersion)
            : null;

        if ($engine === GameEngine::Shading && $shading === null) {
            return response()->json(['error' => 'Game not found'], 404);
        }

        return response()->json([
            'id' => $game->id,
            'name' => $game->name,
            'description' => $game->description,
            'category' => $game->category,
            'routePath' => $game->routePath,
            'engine' => $engine->value,
            'imagePath' => $game->thumbnail,
            'hints' => is_array($game->hints) ? $game->hints : [],
            'has_hints' => true,
            'matching_config' => $engine === GameEngine::Matching
                ? MatchingConfigPresenter::toPlayPayload($game->matching_config)
                : null,
            'emotions_config' => $engine === GameEngine::Emotions
                ? EmotionsConfigPresenter::toPlayPayload($game->emotions_config)
                : null,
            'gameplay' => $this->gameplayItemsForFlutter($game),
            'shading' => $shading,
            'voice' => VoiceConfigPresenter::toPlayPayload($game->voice_config),
            'sdui_config' => null,
        ]);
    }

    /**
     * Return the results history grouped by category.
     */
    public function results(Request $request): JsonResponse
    {
        $user = $request->user();

        $games = Game::with([
            'gameScores' => function ($query) use ($user) {
                $query->where('user_id', $user->id);
            },
            'gameHistories' => function ($query) use ($user) {
                $query->where('user_id', $user->id)
                    ->orderBy('played_at', 'desc')
                    ->with(['skillScoreHistories.skill']);
            },
        ])->get();

        $results = $games
            ->groupBy('category')
            ->map(function ($games, $category): array {
                return [
                    'category' => (string) $category,
                    'games' => $games
                        ->map(fn (Game $game): array => $this->gameResultPayload($game))
                        ->values()
                        ->all(),
                ];
            })
            ->values()
            ->all();

        return response()->json([
            'results' => $results,
        ]);
    }

    /**
     * @return array{
     *     id: int,
     *     name: string,
     *     routePath: string,
     *     imagePath: string|null,
     *     best_score: int|null,
     *     times_played: int,
     *     last_played: Carbon|null,
     *     total_duration: mixed,
     *     play_history: array<int, array<string, mixed>>
     * }
     */
    private function gameResultPayload(Game $game): array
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
            'play_history' => $histories
                ->map(fn (GameHistory $history): array => $this->playHistoryPayload($history))
                ->values()
                ->all(),
        ];
    }

    /**
     * @return array{
     *     id: int,
     *     played_at: Carbon,
     *     duration: int,
     *     session_score: int,
     *     hint_count: int,
     *     retry_count: int,
     * regression_applied: int,
     * skill_changes: array<int, array<string, mixed>>
     * }
     */
    private function playHistoryPayload(GameHistory $history): array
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

    /**
     * Mark the hint as used for the game on the user's current score.
     */
    public function markHintUsed(Request $request, Game $game): Response
    {
        $user = $request->user();

        $gameScore = GameScore::query()->firstOrCreate(
            [
                'user_id' => $user->id,
                'game_id' => $game->id,
            ],
            [
                'score' => 0,
                'hint_used' => false,
            ],
        );

        if (! $gameScore->hint_used) {
            $gameScore->update(['hint_used' => true]);
        }

        return response()->noContent();
    }

    /**
     * Persist a completed game result.
     */
    public function storeResult(Request $request, Game $game): JsonResponse
    {
        $validated = $request->validate([
            'score' => 'required|integer|min:0|max:100',
            'duration' => 'required|integer|min:0',
            'hint_count' => 'nullable|integer|min:0',
            'retry_count' => 'nullable|integer|min:0',
        ]);

        $user = $request->user();

        $this->completeGameSession->handle(
            $user,
            $game,
            (int) $validated['score'],
            (int) $validated['duration'],
            (int) ($validated['hint_count'] ?? 0),
            (int) ($validated['retry_count'] ?? 0),
        );

        $nextGame = $this->userGameQueueService->firstPendingGame($user);

        return response()->json([
            'message' => 'Result recorded successfully.',
            'next_game_route' => $nextGame?->routePath,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function gamePayload(Game $game): array
    {
        return [
            'id' => $game->id,
            'name' => $game->name,
            'description' => $game->description,
            'category' => $game->category,
            'routePath' => $game->routePath,
            'engine' => $game->engine->value,
            'imagePath' => $game->thumbnail,
            'status' => $game->status->value,
            'level' => (string) $game->level->value,
            'min_age' => $game->min_age,
            'max_age' => $game->max_age,
            'is_free' => true,
            'is_locked' => false,
            'target_skills' => $game->target_skills,
            'skill_awards' => $game->skill_awards,
            'hints' => $game->hints,
            'hint_penalty_threshold' => $game->hint_penalty_threshold,
            'retry_penalty_threshold' => $game->retry_penalty_threshold,
            'score_regression' => $game->score_regression,
            'skill_regressions' => $game->skill_regressions,
            'gameplay' => $game->gameplay,
            'matching_config' => $game->matching_config,
            'emotions_config' => $game->emotions_config,
            'voice_config' => $game->voice_config,
        ];
    }

    /**
     * React games have no stored round content (their web implementations are
     * hardcoded components), so synthesise themed gameplay items so the mobile
     * cause/effect engine renders real content instead of its fallback quiz.
     *
     * @return array{items: array<int, array<string, mixed>>}|null
     */
    private function gameplayItemsForFlutter(Game $game): ?array
    {
        if ($game->engine !== GameEngine::React) {
            return null;
        }

        $items = match ($game->routePath) {
            'cause-effect' => [
                ['question' => 'The plant is sad. What does it need to grow?', 'choices' => ['Water', 'Candy', 'A ball'], 'correct' => 0],
                ['question' => 'What happens if the plant gets no water?', 'choices' => ['It grows tall', 'It dries up', 'It sings'], 'correct' => 1],
            ],
            'trace-english' => [
                ['question' => 'Which letter do we trace first?', 'choices' => ['A', 'B', 'C'], 'correct' => 0],
                ['question' => 'After A, which letter comes next?', 'choices' => ['D', 'B', 'C'], 'correct' => 1],
            ],
            'trace-amharic' => [
                ['question' => 'Which fidel do we trace first?', 'choices' => ['ሀ', 'ለ', 'መ'], 'correct' => 0],
                ['question' => 'Which fidel comes after ሀ?', 'choices' => ['ሠ', 'ለ', 'አ'], 'correct' => 1],
            ],
            default => null,
        };

        return $items === null ? null : ['items' => $items];
    }
}
