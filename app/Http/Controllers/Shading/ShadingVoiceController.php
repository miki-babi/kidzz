<?php

namespace App\Http\Controllers\Shading;

use App\Actions\Games\Shading\StoreShadingVoice;
use App\Http\Controllers\Controller;
use App\Http\Requests\Shading\StoreShadingVoiceRequest;
use App\Models\Game;
use App\Support\VoiceConfigPresenter;
use Illuminate\Http\JsonResponse;

class ShadingVoiceController extends Controller
{
    public function store(
        StoreShadingVoiceRequest $request,
        Game $game,
        StoreShadingVoice $storeShadingVoice,
    ): JsonResponse {
        $fresh = $storeShadingVoice->handle(
            $game,
            (string) $request->validated('slot'),
            [
                'en' => $request->file('voice_en'),
                'am' => $request->file('voice_am'),
            ],
            array_values(array_filter([
                $request->boolean('clear_en') ? 'en' : null,
                $request->boolean('clear_am') ? 'am' : null,
            ])),
        );

        return response()->json([
            'voice' => VoiceConfigPresenter::toPlayPayload($fresh->voice_config),
        ]);
    }
}
