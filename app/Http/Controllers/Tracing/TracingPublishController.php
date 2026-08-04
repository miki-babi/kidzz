<?php

namespace App\Http\Controllers\Tracing;

use App\Actions\Games\Tracing\PublishTracingVersion;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tracing\PublishTracingVersionRequest;
use App\Models\Game;
use App\Support\TracingConfigPresenter;
use Illuminate\Http\JsonResponse;

class TracingPublishController extends Controller
{
    public function store(
        PublishTracingVersionRequest $request,
        Game $game,
        PublishTracingVersion $publishTracingVersion,
    ): JsonResponse {
        $published = $publishTracingVersion->handle($game, $request->user());
        $draft = $game->draftVersion()->firstOrFail();

        return response()->json([
            'published' => [
                'id' => $published->id,
                'version' => $published->version,
            ],
            'draft' => TracingConfigPresenter::toBuilderPayload(
                $game,
                $draft,
            )['draft'],
        ]);
    }
}
