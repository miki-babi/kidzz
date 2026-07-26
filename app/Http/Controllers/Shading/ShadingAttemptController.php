<?php

namespace App\Http\Controllers\Shading;

use App\Actions\Games\Shading\AbandonShadingAttempt;
use App\Actions\Games\Shading\RecordShadingCheck;
use App\Actions\Games\Shading\StartShadingAttempt;
use App\Http\Controllers\Controller;
use App\Http\Requests\Shading\AbandonShadingAttemptRequest;
use App\Http\Requests\Shading\RecordShadingCheckRequest;
use App\Http\Requests\Shading\StartShadingAttemptRequest;
use App\Models\Game;
use App\Models\GameAttempt;
use App\Services\UserGameQueueService;
use Illuminate\Http\JsonResponse;

class ShadingAttemptController extends Controller
{
    public function __construct(
        private UserGameQueueService $userGameQueueService,
    ) {}

    public function store(
        StartShadingAttemptRequest $request,
        Game $game,
        StartShadingAttempt $action,
    ): JsonResponse {
        $attempt = $action->handle($request->user(), $game);

        return response()->json([
            'attempt' => [
                'id' => $attempt->id,
                'gameVersionId' => $attempt->game_version_id,
                'status' => $attempt->status->value,
                'startedAt' => $attempt->started_at?->toIso8601String(),
            ],
        ]);
    }

    public function storeCheck(
        RecordShadingCheckRequest $request,
        Game $game,
        GameAttempt $attempt,
        RecordShadingCheck $action,
    ): JsonResponse {
        $result = $action->handle($request->user(), $game, $attempt, $request->validated());

        return response()->json([
            'attempt' => [
                'id' => $result['attempt']->id,
                'status' => $result['attempt']->status->value,
                'score' => $result['attempt']->score,
                'stars' => $result['attempt']->stars,
            ],
            'check' => [
                'id' => $result['check']->id,
                'sequence' => $result['check']->sequence,
            ],
            'result' => $result['response'],
            'nextGameRoute' => $result['check']->completed
                ? $this->userGameQueueService
                    ->firstPendingGame($request->user())
                    ?->routePath
                : null,
        ]);
    }

    public function abandon(
        AbandonShadingAttemptRequest $request,
        Game $game,
        GameAttempt $attempt,
        AbandonShadingAttempt $action,
    ): JsonResponse {
        $attempt = $action->handle($request->user(), $game, $attempt);

        return response()->json([
            'attempt' => [
                'id' => $attempt->id,
                'status' => $attempt->status->value,
            ],
        ]);
    }
}
