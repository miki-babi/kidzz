<?php

namespace App\Http\Controllers\Shading;

use App\Actions\Games\Shading\SaveShadingDraft;
use App\Http\Controllers\Controller;
use App\Http\Requests\Shading\SaveShadingDraftRequest;
use App\Models\Game;
use App\Support\ShadingConfigPresenter;
use Illuminate\Http\JsonResponse;

class ShadingDraftController extends Controller
{
    public function update(
        SaveShadingDraftRequest $request,
        Game $game,
        SaveShadingDraft $saveShadingDraft,
    ): JsonResponse {
        $draft = $saveShadingDraft->handle(
            $game,
            $request->user(),
            $request->validated(),
            $request->file('mask'),
        );

        return response()->json([
            'draft' => ShadingConfigPresenter::toBuilderPayload($game, $draft)['draft'],
        ]);
    }
}
