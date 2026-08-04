<?php

namespace App\Http\Controllers\Tracing;

use App\Actions\Games\Tracing\SaveTracingDraft;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tracing\SaveTracingDraftRequest;
use App\Models\Game;
use App\Support\TracingConfigPresenter;
use Illuminate\Http\JsonResponse;

class TracingDraftController extends Controller
{
    public function update(
        SaveTracingDraftRequest $request,
        Game $game,
        SaveTracingDraft $saveTracingDraft,
    ): JsonResponse {
        $draft = $saveTracingDraft->handle(
            $game,
            $request->user(),
            $request->validated(),
        );

        return response()->json([
            'draft' => TracingConfigPresenter::toBuilderPayload($game, $draft)['draft'],
        ]);
    }
}
