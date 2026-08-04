<?php

namespace App\Http\Controllers\Tracing;

use App\Actions\Games\Tracing\CreateOrCloneDraftVersion;
use App\Enums\GameEngine;
use App\Http\Controllers\Controller;
use App\Models\Game;
use App\Support\TracingConfigPresenter;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TracingBuilderController extends Controller
{
    public function edit(Request $request, Game $game, CreateOrCloneDraftVersion $createOrCloneDraftVersion): Response
    {
        abort_unless($request->user()?->can('manage', $game), 403);
        abort_unless($game->engine === GameEngine::Tracing, 404);

        $draft = $createOrCloneDraftVersion->handle($game, $request->user());

        return Inertia::render(
            'game-builder/tracing/edit',
            TracingConfigPresenter::toBuilderPayload($game, $draft),
        );
    }

    public function preview(Request $request, Game $game): Response
    {
        abort_unless($request->user()?->can('manage', $game), 403);
        abort_unless($game->engine === GameEngine::Tracing, 404);

        return Inertia::render('game-builder/tracing/preview', [
            'gameName' => $game->name,
            'channel' => $request->string('channel')->limit(100)->toString(),
        ]);
    }
}
