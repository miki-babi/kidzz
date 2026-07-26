<?php

namespace App\Http\Controllers\Shading;

use App\Actions\Games\Shading\StoreShadingArtwork;
use App\Http\Controllers\Controller;
use App\Http\Requests\Shading\StoreShadingArtworkRequest;
use App\Models\Game;
use App\Support\ShadingConfigPresenter;
use Illuminate\Http\JsonResponse;

class ShadingArtworkController extends Controller
{
    public function store(
        StoreShadingArtworkRequest $request,
        Game $game,
        StoreShadingArtwork $storeShadingArtwork,
    ): JsonResponse {
        $result = $storeShadingArtwork->handle(
            $game,
            $request->user(),
            $request->file('artwork'),
        );

        return response()->json([
            'replaced' => $result['replaced'],
            'draft' => ShadingConfigPresenter::toBuilderPayload($game, $result['draft'])['draft'],
        ]);
    }
}
