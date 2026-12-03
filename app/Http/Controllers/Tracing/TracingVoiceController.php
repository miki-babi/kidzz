<?php

namespace App\Http\Controllers\Tracing;

use App\Actions\Games\Tracing\StoreTracingRoundVoice;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tracing\StoreTracingRoundVoiceRequest;
use App\Models\Game;
use App\Support\TracingConfigPresenter;
use Illuminate\Http\JsonResponse;

class TracingVoiceController extends Controller
{
    public function store(
        StoreTracingRoundVoiceRequest $request,
        Game $game,
        StoreTracingRoundVoice $storeTracingRoundVoice,
    ): JsonResponse {
        $result = $storeTracingRoundVoice->handle(
            $game,
            $request->user(),
            (string) $request->validated('round_id'),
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
            'roundId' => $result['roundId'],
            'draft' => TracingConfigPresenter::toBuilderPayload($game, $result['draft'])['draft'],
        ]);
    }
}
