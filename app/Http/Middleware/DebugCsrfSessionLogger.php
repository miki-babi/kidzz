<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class DebugCsrfSessionLogger
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->is('register') && ! $request->is('login')) {
            return $next($request);
        }

        $this->writeSnapshot($request, 'before-handler-stack-end');

        return $next($request);
    }

    public static function writeSnapshot(Request $request, string $phase): void
    {
        // #region agent log
        $hasSession = $request->hasSession();
        $sessionToken = null;
        $sessionId = null;

        if ($hasSession) {
            try {
                $sessionToken = $request->session()->token();
                $sessionId = $request->session()->getId();
            } catch (\Throwable) {
                $hasSession = false;
            }
        }

        $headerToken = $request->header('X-CSRF-TOKEN');
        $xsrfHeader = $request->header('X-XSRF-TOKEN');
        $inputToken = $request->input('_token');
        $cookieNames = array_keys($request->cookies->all());

        $payload = [
            'sessionId' => '4b7a78',
            'runId' => 'pre-fix',
            'hypothesisId' => 'A-B-C-D-E',
            'location' => 'DebugCsrfSessionLogger.php:writeSnapshot',
            'message' => 'auth csrf/session snapshot',
            'data' => [
                'phase' => $phase,
                'method' => $request->method(),
                'path' => $request->path(),
                'scheme' => $request->getScheme(),
                'host' => $request->getHost(),
                'appUrl' => config('app.url'),
                'hasSession' => $hasSession,
                'hasSessionCookie' => $request->cookies->has(config('session.cookie')),
                'hasXsrfCookie' => $request->cookies->has('XSRF-TOKEN'),
                'sessionCookieName' => config('session.cookie'),
                'cookieNames' => $cookieNames,
                'sessionIdPrefix' => $sessionId ? substr($sessionId, 0, 8) : null,
                'sessionTokenPrefix' => $sessionToken ? substr($sessionToken, 0, 8) : null,
                'hasXsrfHeader' => $request->headers->has('X-XSRF-TOKEN'),
                'hasCsrfHeader' => $request->headers->has('X-CSRF-TOKEN'),
                'headerTokenPrefix' => is_string($headerToken) ? substr($headerToken, 0, 8) : null,
                'xsrfHeaderLen' => is_string($xsrfHeader) ? strlen($xsrfHeader) : 0,
                'hasInputToken' => is_string($inputToken) && $inputToken !== '',
                'inputTokenPrefix' => is_string($inputToken) ? substr($inputToken, 0, 8) : null,
                'inputMatchesSession' => is_string($inputToken) && is_string($sessionToken) && hash_equals($sessionToken, $inputToken),
                'secureConfig' => config('session.secure'),
                'sameSite' => config('session.same_site'),
                'sessionDomain' => config('session.domain'),
            ],
            'timestamp' => (int) (microtime(true) * 1000),
        ];

        file_put_contents(base_path('debug-4b7a78.log'), json_encode($payload)."\n", FILE_APPEND);
        // #endregion
    }
}
