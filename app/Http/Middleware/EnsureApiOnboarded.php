<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureApiOnboarded
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()?->onboarded) {
            return response()->json([
                'message' => 'Onboarding is required before accessing this resource.',
                'code' => 'onboarding_required',
            ], 403);
        }

        return $next($request);
    }
}
