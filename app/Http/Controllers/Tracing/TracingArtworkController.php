<?php

namespace App\Http\Controllers\Tracing;

use App\Actions\Games\Tracing\StoreTracingRoundArtwork;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tracing\StoreTracingRoundArtworkRequest;
use App\Models\Game;
use App\Support\TracingConfigPresenter;
use Illuminate\Http\JsonResponse;

class TracingArtworkController extends Controller
{
    public function store(
        StoreTracingRoundArtworkRequest $request,
        Game $game,
        StoreTracingRoundArtwork $storeTracingRoundArtwork,
    ): JsonResponse {
        $result = $storeTracingRoundArtwork->handle(
            $game,
            $request->user(),
            (string) $request->validated('round_id'),
            $request->file('artwork'),
        );

        return response()->json([
            'replaced' => $result['replaced'],
            'roundId' => $result['roundId'],
            'draft' => TracingConfigPresenter::toBuilderPayload($game, $result['draft'])['draft'],
        ]);
    }
}
