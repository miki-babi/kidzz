<?php

use App\Http\Middleware\DebugCsrfSessionLogger;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Session\TokenMismatchException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        // Ensure logger is in the web stack, ordered before CSRF verification.
        $middleware->web(append: [
            DebugCsrfSessionLogger::class,
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->prependToPriorityList(
            before: VerifyCsrfToken::class,
            prepend: DebugCsrfSessionLogger::class,
        );
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*'),
        );

        $exceptions->reportable(function (TokenMismatchException $e): void {
            // #region agent log
            $request = request();

            if ($request instanceof Request) {
                DebugCsrfSessionLogger::writeSnapshot($request, 'token-mismatch');
            }

            $payload = [
                'sessionId' => '4b7a78',
                'runId' => 'pre-fix',
                'hypothesisId' => 'C-D',
                'location' => 'bootstrap/app.php:TokenMismatchException',
                'message' => '419 TokenMismatchException thrown',
                'data' => [
                    'method' => $request?->method(),
                    'path' => $request?->path(),
                    'scheme' => $request?->getScheme(),
                    'host' => $request?->getHost(),
                    'hasSessionCookie' => $request?->cookies->has(config('session.cookie')),
                    'hasXsrfHeader' => $request?->headers->has('X-XSRF-TOKEN'),
                    'hasCsrfHeader' => $request?->headers->has('X-CSRF-TOKEN'),
                    'hasInputToken' => filled($request?->input('_token')),
                    'exception' => $e->getMessage(),
                ],
                'timestamp' => (int) (microtime(true) * 1000),
            ];
            file_put_contents(base_path('debug-4b7a78.log'), json_encode($payload)."\n", FILE_APPEND);
            // #endregion
        });
    })->create();
