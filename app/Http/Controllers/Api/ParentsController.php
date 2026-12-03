<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\ParentProgressResource;
use App\Services\PlayerProgressService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ParentsController extends Controller
{
    public function __construct(
        private PlayerProgressService $playerProgressService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        return ParentProgressResource::make(
            $this->playerProgressService->forUser($request->user()),
        )->response();
    }
}
