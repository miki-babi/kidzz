<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\AudioCatalogResource;
use App\Support\AudioConfigPresenter;
use Illuminate\Http\JsonResponse;

class AudioController extends Controller
{
    public function show(): JsonResponse
    {
        return AudioCatalogResource::make(
            AudioConfigPresenter::toApiPayload(),
        )->response();
    }
}
