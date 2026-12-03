<?php

namespace App\Http\Controllers;

use App\Actions\Games\CompleteGameSession;
use App\Enums\GameEngine;
use App\Models\Game;
use App\Models\GameScore;
use App\Services\ParentalControlService;
use App\Services\UserGameQueueService;
use App\Support\GamePlayPayload;
use App\Support\GameResultsPayload;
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
            ->webPlayable()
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
            Game::query()->whereKey($game->id)->webPlayable()->exists(),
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

        return Inertia::render('games/show', [
            'game' => GamePlayPayload::build($game, $user),
        ]);
    }

    public function markHintUsed(Request $request, Game $game)
    {
        abort_unless(
            Game::query()->whereKey($game->id)->webPlayable()->exists(),
            404,
        );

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
        abort_unless(
            Game::query()->whereKey($game->id)->webPlayable()->exists(),
            404,
        );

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

        $nextGame = $this->userGameQueueService->pendingGames($user)
            ->first(fn (Game $queuedGame): bool => $queuedGame->available_on_web);

        Inertia::flash('next_game_route', $nextGame?->routePath);

        return Inertia::back();
    }

    public function results(Request $request)
    {
        $results = GameResultsPayload::forUser($request->user());

        return Inertia::render('games/results', [
            'results' => $results,
        ]);
    }
}
