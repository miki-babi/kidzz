<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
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
        return response()->json(
            $this->playerProgressService->forUser($request->user()),
        );
    }
}
