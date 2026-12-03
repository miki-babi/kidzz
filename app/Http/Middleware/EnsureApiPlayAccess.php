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
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null) {
            return response()->json([
                'message' => 'Unauthenticated.',
            ], 401);
        }

        $playAccess = $this->parentalControlService->statusFor($user);

        if (! $playAccess['allowed']) {
            return response()->json([
                'message' => 'Play access is blocked by parental controls.',
                'code' => 'play_blocked',
                'play_access' => $playAccess,
            ], 403);
        }

        return $next($request);
    }
}
