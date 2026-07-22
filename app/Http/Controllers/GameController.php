<?php

namespace App\Http\Controllers;

use App\Enums\GameEngine;
use App\Models\Game;
use App\Models\GameHistory;
use App\Models\GameScore;
use App\Services\ParentalControlService;
use App\Services\SkillScoreService;
use App\Services\UserGameQueueService;
use App\Support\EmotionsConfigPresenter;
use App\Support\MatchingConfigPresenter;
use App\Support\VoiceConfigPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class GameController extends Controller
{
    public function __construct(
        private SkillScoreService $skillScoreService,
        private UserGameQueueService $userGameQueueService,
        private ParentalControlService $parentalControlService,
    ) {}

    public function index(): InertiaResponse
    {
        $games = Game::query()
            ->orderBy('category')
            ->orderBy('name')
            ->get();

        $user = request()->user();
        $hasActiveAccount = $user !== null
            && $user->paymentTrackings()
                ->where('plan_type', 'premium')
                ->where('is_active', true)
                ->exists();

        $catalog = $this->gameCatalogPayload($games, $user);
        $recommendedCategory = collect($catalog['recommended_game_ids'])
            ->map(fn (int $id): ?string => $games->firstWhere('id', $id)?->category)
            ->filter()
            ->countBy()
            ->sortDesc()
            ->keys()
            ->first() ?? 'Recommended';

        Log::info('Games page loaded.', [
            'user_id' => $user?->id,
            'games_count' => $games->count(),
            'has_active_account' => $hasActiveAccount,
            'recommended_category' => $recommendedCategory,
            'recommended_game_ids' => $catalog['recommended_game_ids'],
        ]);

        $queueProgress = [
            'completed' => 0,
            'total' => 0,
        ];

        if ($user !== null) {
            $queueProgress = $this->userGameQueueService->queueProgress($user);
        }

        return Inertia::render('games', [
            'games' => $catalog['games'],
            'hasActiveAccount' => $hasActiveAccount,
            'recommendedCategory' => $recommendedCategory,
            'demoPrice' => 9.99,
            'queueProgress' => $queueProgress,
            'play_access' => $user !== null
                ? $this->parentalControlService->statusFor($user)
                : null,
        ]);
    }

    public function show(Game $game): InertiaResponse|RedirectResponse
    {
        $user = request()->user();

        if ($user !== null) {
            $playAccess = $this->parentalControlService->statusFor($user);

            if (! $playAccess['allowed']) {
                Inertia::flash('play_blocked_reason', $playAccess['reason']);

                return to_route('dashboard');
            }
        }

        $hintUsed = false;

        if ($user !== null) {
            $hintUsed = (bool) GameScore::query()
                ->where('user_id', $user->id)
                ->where('game_id', $game->id)
                ->value('hint_used');
        }

        $engine = $game->engine ?? GameEngine::React;

        return Inertia::render('games/show', [
            'game' => [
                'id' => $game->id,
                'name' => $game->name,
                'description' => $game->description,
                'category' => $game->category,
                'routePath' => $game->routePath,
                'engine' => $engine->value,
                'imagePath' => $game->thumbnail,
                'hints' => is_array($game->hints) ? $game->hints : [],
                'has_hints' => true,
                'hint_used' => $hintUsed,
                'matching' => $engine === GameEngine::Matching
                    ? MatchingConfigPresenter::toPlayPayload($game->matching_config)
                    : null,
                'emotions' => $engine === GameEngine::Emotions
                    ? EmotionsConfigPresenter::toPlayPayload($game->emotions_config)
                    : null,
                'voice' => VoiceConfigPresenter::toPlayPayload($game->voice_config),
            ],
        ]);
    }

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

    public function storeResult(Request $request, Game $game): RedirectResponse
    {
        $validated = $request->validate([
            'score' => 'required|integer|min:0|max:100',
            'duration' => 'required|integer|min:0',
            'hint_count' => 'nullable|integer|min:0',
            'retry_count' => 'nullable|integer|min:0',
        ]);

        $user = $request->user();

        DB::transaction(function () use ($user, $game, $validated): void {
            $hintCount = (int) ($validated['hint_count'] ?? 0);
            $retryCount = (int) ($validated['retry_count'] ?? 0);
            $regressionApplied = $this->calculateRegressionMultiplier(
                $game,
                $hintCount,
                $retryCount,
            );
            $scoreRegression = max(0, (int) ($game->score_regression ?? 0));
            $adjustedScore = max(
                0,
                (int) $validated['score'] - ($regressionApplied * $scoreRegression),
            );

            $gameScore = GameScore::query()
                ->where('user_id', $user->id)
                ->where('game_id', $game->id)
                ->first();

            if ($gameScore) {
                $gameScore->update([
                    'score' => max($gameScore->score, $adjustedScore),
                    'hint_used' => $gameScore->hint_used || $hintCount > 0,
                    'hint_count' => max((int) $gameScore->hint_count, $hintCount),
                    'retry_count' => max((int) $gameScore->retry_count, $retryCount),
                    'regression_applied' => max((int) $gameScore->regression_applied, $regressionApplied),
                ]);
            } else {
                $gameScore = GameScore::query()->create([
                    'user_id' => $user->id,
                    'game_id' => $game->id,
                    'score' => $adjustedScore,
                    'hint_used' => $hintCount > 0,
                    'hint_count' => $hintCount,
                    'retry_count' => $retryCount,
                    'regression_applied' => $regressionApplied,
                ]);
            }

            $gameHistory = GameHistory::query()->create([
                'user_id' => $user->id,
                'game_id' => $game->id,
                'game_score_id' => $gameScore->id,
                'played_at' => now(),
                'duration' => $validated['duration'],
                'session_score' => $adjustedScore,
                'hint_count' => $hintCount,
                'retry_count' => $retryCount,
                'regression_applied' => $regressionApplied,
            ]);

            $context = [
                'hint_count' => $hintCount,
                'retry_count' => $retryCount,
                'regression_multiplier' => $regressionApplied,
            ];

            $awardChanges = $this->skillScoreService->applyGameAwards(
                $user,
                $game,
                $adjustedScore,
                $context,
            );

            $regressionChanges = $this->skillScoreService->applyGameRegressions(
                $user,
                $game,
                $regressionApplied,
                $context,
            );

            $this->skillScoreService->persistSkillScoreHistories(
                $user,
                $game,
                $gameHistory,
                array_merge($awardChanges, $regressionChanges),
            );

            $this->userGameQueueService->markCompleted($user, $game);

            $games = Game::query()
                ->orderBy('category')
                ->orderBy('name')
                ->get();

            $this->userGameQueueService->generateQueue($user, $games);
        });

        $nextGame = $this->userGameQueueService->firstPendingGame($user);

        Inertia::flash('next_game_route', $nextGame?->routePath);

        return Inertia::back();
    }

    private function calculateRegressionMultiplier(
        Game $game,
        int $hintCount,
        int $retryCount,
    ): int {
        $multiplier = 0;

        $hintThreshold = (int) ($game->hint_penalty_threshold ?? 0);

        if ($hintThreshold > 0) {
            $multiplier += (int) floor($hintCount / $hintThreshold);
        }

        $retryThreshold = (int) ($game->retry_penalty_threshold ?? 0);

        if ($retryThreshold > 0) {
            $multiplier += (int) floor($retryCount / $retryThreshold);
        }

        return $multiplier;
    }

    public function results(Request $request): InertiaResponse
    {
        $user = $request->user();

        $games = Game::with([
            'gameScores' => function ($query) use ($user) {
                $query->where('user_id', $user->id);
            },
            'gameHistories' => function ($query) use ($user) {
                $query->where('user_id', $user->id)
                    ->orderBy('played_at', 'desc')
                    ->with([
                        'skillScoreHistories.skill',
                    ]);
            },
        ])->get();

        $results = $games->groupBy('category')->map(function ($games, $category) {
            return [
                'category' => $category,
                'games' => $games->map(function ($game) {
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
                        'play_history' => $histories->map(function ($history) {
                            return [
                                'id' => $history->id,
                                'played_at' => $history->played_at,
                                'duration' => $history->duration,
                                'session_score' => $history->session_score,
                                'hint_count' => $history->hint_count,
                                'retry_count' => $history->retry_count,
                                'regression_applied' => $history->regression_applied,
                                'skill_changes' => $history->skillScoreHistories->map(function ($entry) {
                                    return [
                                        'skill_id' => $entry->skill_id,
                                        'skill_name' => $entry->skill?->name,
                                        'event_type' => $entry->event_type->value,
                                        'score_before' => $entry->score_before,
                                        'score_after' => $entry->score_after,
                                        'delta' => $entry->delta,
                                    ];
                                })->values(),
                            ];
                        })->values(),
                    ];
                }),
            ];
        })->values();

        return Inertia::render('games/results', [
            'results' => $results,
        ]);
    }
}
