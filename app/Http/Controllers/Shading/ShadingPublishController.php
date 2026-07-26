<?php

namespace App\Http\Controllers\Shading;

use App\Actions\Games\Shading\PublishShadingVersion;
use App\Http\Controllers\Controller;
use App\Http\Requests\Shading\PublishShadingVersionRequest;
use App\Models\Game;
use App\Support\ShadingConfigPresenter;
use Illuminate\Http\JsonResponse;

class ShadingPublishController extends Controller
{
    public function store(
        PublishShadingVersionRequest $request,
        Game $game,
        PublishShadingVersion $publishShadingVersion,
    ): JsonResponse {
        $published = $publishShadingVersion->handle($game, $request->user());
        $draft = $game->draftVersion()->with('regions')->firstOrFail();

        return response()->json([
            'published' => [
                'id' => $published->id,
                'version' => $published->version,
                'difficultyScore' => $published->difficulty_score,
                'difficultyLevel' => $published->difficulty_level,
            ],
            'draft' => ShadingConfigPresenter::toBuilderPayload(
                $game,
                $draft,
            )['draft'],
        ]);
    }
}
