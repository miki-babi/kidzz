<?php

namespace App\Http\Controllers\Shading;

use App\Actions\Games\Shading\CreateOrCloneDraftVersion;
use App\Enums\GameEngine;
use App\Http\Controllers\Controller;
use App\Models\Game;
use App\Support\ShadingConfigPresenter;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShadingBuilderController extends Controller
{
    public function edit(Request $request, Game $game, CreateOrCloneDraftVersion $createOrCloneDraftVersion): Response
    {
        abort_unless($request->user()?->can('manage', $game), 403);
        abort_unless($game->engine === GameEngine::Shading, 404);

        $draft = $createOrCloneDraftVersion->handle($game, $request->user());

        return Inertia::render(
            'game-builder/shading/edit',
            ShadingConfigPresenter::toBuilderPayload($game, $draft->load('regions')),
        );
    }

    public function preview(Request $request, Game $game): Response
    {
        abort_unless($request->user()?->can('manage', $game), 403);
        abort_unless($game->engine === GameEngine::Shading, 404);

        return Inertia::render('game-builder/shading/preview', [
            'gameName' => $game->name,
            'channel' => $request->string('channel')->limit(100)->toString(),
        ]);
    }
}
