<?php

namespace App\Http\Controllers;

use App\Services\PlayerProgressService;
use Inertia\Inertia;
use Inertia\Response;

class ParentsController extends Controller
{
    public function __construct(
        private PlayerProgressService $playerProgressService,
    ) {}

    public function index(): Response
    {
        $user = request()->user();

        return Inertia::render('parents/index', $this->playerProgressService->forUser($user));
    }
}
