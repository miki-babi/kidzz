<?php

namespace App\Http\Middleware;

use App\Services\ParentalControlService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureApiPlayAccess
{
    public function __construct(
        private ParentalControlService $parentalControlService,
    ) {}

    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $this->parentalControlService->isAllowed($request->user())) {
            abort(403);
        }

        return $next($request);
    }
}
