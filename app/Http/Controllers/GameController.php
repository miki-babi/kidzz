<?php

namespace App\Http\Controllers;

use App\Actions\Games\CompleteGameSession;
use App\Enums\GameEngine;
use App\Models\Game;
use App\Models\GameScore;
use App\Services\ParentalControlService;
use App\Services\UserGameQueueService;
use App\Support\EmotionsConfigPresenter;
use App\Support\MatchingConfigPresenter;
use App\Support\ShadingConfigPresenter;
use App\Support\TracingConfigPresenter;
use App\Support\VoiceConfigPresenter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class GameController extends Controller
{
    public function __construct(
        private CompleteGameSession $completeGameSession,
        private UserGameQueueService $userGameQueueService,
        private ParentalControlService $parentalControlService,
    ) {}

    public function index()
    {
        $games = Game::query()
            ->playable()
            ->with('publishedVersion')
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

    public function show(Game $game)
    {
        abort_unless(
            Game::query()->whereKey($game->id)->playable()->exists(),
            404,
        );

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
        $publishedShadingVersion = $engine === GameEngine::Shading
            ? $game->publishedVersion()->first()
            : null;
        $shading = $engine === GameEngine::Shading
            ? ShadingConfigPresenter::toPlayPayload($publishedShadingVersion)
            : null;

        if ($engine === GameEngine::Shading && $shading === null) {
            abort(404);
        }

        $publishedTracingVersion = $engine === GameEngine::Tracing
            ? $game->publishedVersion()->first()
            : null;
        $tracing = $engine === GameEngine::Tracing
            ? TracingConfigPresenter::toPlayPayload($publishedTracingVersion)
            : null;

        if ($engine === GameEngine::Tracing && $tracing === null) {
            abort(404);
        }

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
                'shading' => $shading,
                'tracing' => $tracing,
                'voice' => VoiceConfigPresenter::toPlayPayload($game->voice_config),
            ],
        ]);
    }

    public function markHintUsed(Request $request, Game $game)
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

    public function storeResult(Request $request, Game $game)
    {
        abort_if(
            $game->engine === GameEngine::Shading,
            409,
            'Shading results must be submitted through the active attempt.',
        );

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

        Inertia::flash('next_game_route', $nextGame?->routePath);

        return Inertia::back();
    }

    public function results(Request $request)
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
