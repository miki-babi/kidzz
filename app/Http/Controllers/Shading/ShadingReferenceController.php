<?php

namespace App\Http\Controllers\Shading;

use App\Actions\Games\Shading\StoreShadingReference;
use App\Http\Controllers\Controller;
use App\Http\Requests\Shading\StoreShadingReferenceRequest;
use App\Models\Game;
use App\Support\ShadingConfigPresenter;
use Illuminate\Http\JsonResponse;

class ShadingReferenceController extends Controller
{
    public function store(
        StoreShadingReferenceRequest $request,
        Game $game,
        StoreShadingReference $storeShadingReference,
    ): JsonResponse {
        $result = $storeShadingReference->handle(
            $game,
            $request->user(),
            $request->file('reference'),
        );

        return response()->json([
            'replaced' => $result['replaced'],
            'draft' => ShadingConfigPresenter::toBuilderPayload($game, $result['draft'])['draft'],
        ]);
    }
}
