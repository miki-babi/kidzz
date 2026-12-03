<?php

namespace App\Http\Controllers\Api;

use App\Actions\Games\CompleteGameSession;
use App\Enums\GameEngine;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreGameResultRequest;
use App\Http\Resources\Api\V1\GameCatalogResource;
use App\Http\Resources\Api\V1\GamePlayResource;
use App\Http\Resources\Api\V1\GameResultsResource;
use App\Http\Resources\Api\V1\GameResultSubmissionResource;
use App\Models\Game;
use App\Models\GameScore;
use App\Services\ParentalControlService;
use App\Services\UserGameQueueService;
use App\Support\AudioConfigPresenter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;

class GameController extends Controller
{
    public function __construct(
        private CompleteGameSession $completeGameSession,
        private UserGameQueueService $userGameQueueService,
        private ParentalControlService $parentalControlService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $games = Game::query()
            ->mobilePlayable()
            ->with('publishedVersion')
            ->orderBy('category')
            ->orderBy('name')
            ->get();

        $user = $request->user();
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

        Log::info('API games catalog loaded.', [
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

        $profile = $user?->userProfile()->first();

        return GameCatalogResource::make([
            'games' => $catalog['games'],
            'hasActiveAccount' => $hasActiveAccount,
            'recommendedCategory' => $recommendedCategory,
            'demoPrice' => 9.99,
            'queueProgress' => $queueProgress,
            'play_access' => $user !== null
                ? $this->parentalControlService->statusFor($user)
                : null,
            'audio' => AudioConfigPresenter::toApiPayload(),
            'sensory_sensitivity' => $profile?->sensory_sensitivity,
            'gender' => $profile?->gender,
            'age' => $profile?->age,
        ])->response();
    }

    public function results(Request $request): JsonResponse
    {
        return GameResultsResource::make([
            'user' => $request->user(),
        ])->response();
    }

    public function show(Request $request, Game $game): JsonResponse
    {
        abort_unless(
            Game::query()->whereKey($game->id)->mobilePlayable()->exists(),
            404,
        );

        return GamePlayResource::make([
            'game' => $game,
            'user' => $request->user(),
        ])->response();
    }

    public function markHintUsed(Request $request, Game $game): Response
    {
        abort_unless(
            Game::query()->whereKey($game->id)->mobilePlayable()->exists(),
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

    public function storeResult(StoreGameResultRequest $request, Game $game): JsonResponse
    {
        abort_unless(
            Game::query()->whereKey($game->id)->mobilePlayable()->exists(),
            404,
        );

        abort_if(
            $game->engine === GameEngine::Shading,
            409,
            'Shading results must be submitted through the active attempt.',
        );

        $validated = $request->validated();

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
            ->first(fn (Game $queuedGame): bool => $queuedGame->available_on_mobile);

        return GameResultSubmissionResource::make([
            'next_game_route' => $nextGame?->routePath,
        ])->response();
    }
}
