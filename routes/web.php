<?php

use App\Http\Controllers\Auth\GoogleAuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DemoPaymentController;
use App\Http\Controllers\GameController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\ParentalControlsController;
use App\Http\Controllers\ParentsController;
use App\Http\Controllers\PaymentTrackingController;
use App\Http\Controllers\Shading\ShadingArtworkController;
use App\Http\Controllers\Shading\ShadingAttemptController;
use App\Http\Controllers\Shading\ShadingBuilderController;
use App\Http\Controllers\Shading\ShadingDraftController;
use App\Http\Controllers\Shading\ShadingPublishController;
use App\Http\Controllers\Shading\ShadingReferenceController;
use App\Http\Controllers\Shading\ShadingVoiceController;
use App\Http\Controllers\Tracing\TracingArtworkController;
use App\Http\Controllers\Tracing\TracingBuilderController;
use App\Http\Controllers\Tracing\TracingDraftController;
use App\Http\Controllers\Tracing\TracingPublishController;
use App\Http\Controllers\Tracing\TracingVoiceController;
use App\Http\Middleware\EnsureOnboarded;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'landing')->name('home');

Route::get('/clear', function () {
    $commands = [
        'optimize:clear',
        'config:clear',
        'route:clear',
        'cache:clear',
        // 'optimize',
        'storage:link',
    ];

    $results = [];

    foreach ($commands as $command) {
        Artisan::call($command);
        $results[$command] = trim(Artisan::output());
    }

    return response()->json([
        'message' => 'Cache cleared successfully.',
        'results' => $results,
    ]);
});

Route::get('/debug-log', function () {
    $tail = function (string $path, int $lines = 80): string {
        if (! is_file($path)) {
            return "(missing: {$path})";
        }

        $all = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);

        return implode("\n", array_slice($all, -$lines));
    };

    return response(
        "=== laravel.log ===\n".
        $tail(storage_path('logs/laravel.log')).
        "\n\n=== prod-debug.log ===\n".
        $tail(storage_path('logs/prod-debug.log'), 40).
        "\n",
        200,
        ['Content-Type' => 'text/plain; charset=UTF-8'],
    );
});

Route::get('/storage', function () {
    Artisan::call('storage:link');

    return response()->json([
        'message' => 'Storage link created successfully.',
        'output' => trim(Artisan::output()),
    ]);
});

Route::middleware('guest')->prefix('auth/google')->name('auth.google.')->group(function () {
    Route::get('redirect', [GoogleAuthController::class, 'redirect'])->name('redirect');
    Route::get('callback', [GoogleAuthController::class, 'callback'])->name('callback');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/onboarding', [OnboardingController::class, 'show'])->name('onboarding');

    Route::post('/onboarding', [OnboardingController::class, 'store'])->name('onboarding.store');

    Route::middleware('can:manage,game')
        ->prefix('game-builder/shading/{game}')
        ->group(function (): void {
            Route::get('/', [ShadingBuilderController::class, 'edit'])
                ->name('shading.builder.edit');
            Route::get('/preview', [ShadingBuilderController::class, 'preview'])
                ->name('shading.builder.preview');
            Route::post('/artwork', [ShadingArtworkController::class, 'store'])
                ->middleware('throttle:shading-uploads')
                ->name('shading.builder.artwork');
            Route::post('/reference', [ShadingReferenceController::class, 'store'])
                ->middleware('throttle:shading-uploads')
                ->name('shading.builder.reference');
            Route::post('/voice', [ShadingVoiceController::class, 'store'])
                ->middleware('throttle:shading-uploads')
                ->name('shading.builder.voice');
            Route::post('/draft', [ShadingDraftController::class, 'update'])
                ->middleware('throttle:shading-uploads')
                ->name('shading.builder.draft');
            Route::post('/publish', [ShadingPublishController::class, 'store'])
                ->middleware('throttle:shading-uploads')
                ->name('shading.builder.publish');
        });

    Route::middleware('can:manage,game')
        ->prefix('game-builder/tracing/{game}')
        ->group(function (): void {
            Route::get('/', [TracingBuilderController::class, 'edit'])
                ->name('tracing.builder.edit');
            Route::get('/preview', [TracingBuilderController::class, 'preview'])
                ->name('tracing.builder.preview');
            Route::post('/artwork', [TracingArtworkController::class, 'store'])
                ->middleware('throttle:tracing-uploads')
                ->name('tracing.builder.artwork');
            Route::post('/voice', [TracingVoiceController::class, 'store'])
                ->middleware('throttle:tracing-uploads')
                ->name('tracing.builder.voice');
            Route::post('/draft', [TracingDraftController::class, 'update'])
                ->middleware('throttle:tracing-uploads')
                ->name('tracing.builder.draft');
            Route::post('/publish', [TracingPublishController::class, 'store'])
                ->middleware('throttle:tracing-uploads')
                ->name('tracing.builder.publish');
        });

    Route::middleware([EnsureOnboarded::class])->group(function () {
        Route::get('/parents', [ParentsController::class, 'index'])->name('parents.index');
        Route::get('/parents/controls', [ParentalControlsController::class, 'edit'])->name('parents.controls.edit');
        Route::put('/parents/controls', [ParentalControlsController::class, 'update'])->name('parents.controls.update');

        Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
        Route::get('/games', [GameController::class, 'index'])->name('games');
        Route::get('/games/results', [GameController::class, 'results'])->name('games.results');

        Route::get('/games/{game}', [GameController::class, 'show'])->name('games.show');
        Route::post('/games/{game}/result', [GameController::class, 'storeResult'])->name('games.result.store');
        Route::post('/games/{game}/hint-used', [GameController::class, 'markHintUsed'])->name('games.hint-used');

        Route::scopeBindings()
            ->middleware('throttle:shading-gameplay')
            ->group(function (): void {
                Route::post('/games/{game}/shading-attempts', [ShadingAttemptController::class, 'store'])
                    ->name('shading.attempts.store');
                Route::post(
                    '/games/{game}/shading-attempts/{attempt}/checks',
                    [ShadingAttemptController::class, 'storeCheck'],
                )->name('shading.attempts.checks.store');
                Route::patch(
                    '/games/{game}/shading-attempts/{attempt}/abandon',
                    [ShadingAttemptController::class, 'abandon'],
                )->name('shading.attempts.abandon');
            });

        Route::get('/pay', [DemoPaymentController::class, 'create'])->name('pay.create');
        Route::post('/pay', [DemoPaymentController::class, 'store'])->name('pay.store');

        Route::get('/payment-trackings', [PaymentTrackingController::class, 'index'])->name('payment-trackings.index');
        Route::post('/payment-trackings', [PaymentTrackingController::class, 'store'])->name('payment-trackings.store');
        Route::patch('/payment-trackings/{paymentTracking}', [PaymentTrackingController::class, 'update'])->name('payment-trackings.update');
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
