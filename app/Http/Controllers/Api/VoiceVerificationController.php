<?php

namespace App\Http\Controllers\Api;

use App\Actions\Voice\VerifySpokenPhrase;
use App\Enums\GameEngine;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\VerifySpokenPhraseRequest;
use App\Http\Resources\Api\V1\VoiceVerifyResource;
use App\Models\Game;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\UploadedFile;

class VoiceVerificationController extends Controller
{
    public function store(VerifySpokenPhraseRequest $request, VerifySpokenPhrase $action): JsonResponse
    {
        /** @var UploadedFile $audio */
        $audio = $request->file('audio');

        $game = Game::query()
            ->mobilePlayable()
            ->whereKey($request->integer('game_id'))
            ->first();

        abort_unless($game instanceof Game, 404);
        abort_unless($game->engine === GameEngine::Speech, 404);

        return VoiceVerifyResource::make($action->handle(
            $audio,
            $game,
            $request->integer('round_index'),
        ))->response();
    }
}
