<?php

use App\Http\Controllers\Api\AudioController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\GameController;
use App\Http\Controllers\Api\GuestAuthController;
use App\Http\Controllers\Api\LinkAccountController;
use App\Http\Controllers\Api\OnboardingController;
use App\Http\Controllers\Api\ParentalControlsController;
use App\Http\Controllers\Api\ParentsController;
use App\Http\Controllers\Api\SyncCatalogController;
use App\Http\Controllers\Api\SyncEventsController;
use App\Http\Controllers\Api\SyncStateController;
use App\Http\Controllers\Api\VoiceVerificationController;
use App\Http\Controllers\Shading\ShadingAttemptController;
use App\Http\Middleware\EnsureApiOnboarded;
use App\Http\Middleware\EnsureApiPlayAccess;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::prefix('auth')->group(function (): void {
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::post('/google', [AuthController::class, 'google'])->middleware('throttle:login');
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:login');
    Route::post('/guest', [GuestAuthController::class, 'store'])->middleware('throttle:guest-auth');
    Route::post('/two-factor-challenge', [AuthController::class, 'twoFactorChallenge'])
        ->middleware('throttle:login');

    if (Features::enabled(Features::resetPasswords())) {
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])
            ->middleware('throttle:login');
        Route::post('/reset-password', [AuthController::class, 'resetPassword'])
            ->middleware('throttle:login');
    }

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/user', [AuthController::class, 'user']);
        Route::post('/link', [LinkAccountController::class, 'store'])->middleware('throttle:login');
    });
});

// Local-first sync API. Intentionally NOT gated behind onboarding — guests
// sync content before completing onboarding on-device.
Route::prefix('sync')->middleware('auth:sanctum')->group(function (): void {
    Route::get('/catalog', [SyncCatalogController::class, 'show']);
    Route::post('/events', [SyncEventsController::class, 'store'])->middleware('throttle:sync-events');
    Route::get('/state', [SyncStateController::class, 'show']);
});

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/onboarding', [OnboardingController::class, 'show']);
    Route::post('/onboarding', [OnboardingController::class, 'store']);
});

Route::middleware(['auth:sanctum', EnsureApiOnboarded::class])->group(function (): void {
    Route::get('/audio', [AudioController::class, 'show']);
    Route::get('/games', [GameController::class, 'index']);
    Route::get('/games/results', [GameController::class, 'results']);

    Route::get('/parents', [ParentsController::class, 'index']);
    Route::get('/parents/controls', [ParentalControlsController::class, 'show']);
    Route::put('/parents/controls', [ParentalControlsController::class, 'update']);

    Route::middleware(EnsureApiPlayAccess::class)->group(function (): void {
        Route::post('/voice/verify', [VoiceVerificationController::class, 'store'])
            ->middleware('throttle:voice-verify');

        Route::get('/games/{game}', [GameController::class, 'show']);
        Route::post('/games/{game}/result', [GameController::class, 'storeResult']);
        Route::post('/games/{game}/hint-used', [GameController::class, 'markHintUsed']);

        Route::scopeBindings()
            ->middleware('throttle:shading-gameplay')
            ->group(function (): void {
                Route::post('/games/{game}/shading-attempts', [ShadingAttemptController::class, 'store']);
                Route::post(
                    '/games/{game}/shading-attempts/{attempt}/checks',
                    [ShadingAttemptController::class, 'storeCheck'],
                );
                Route::patch(
                    '/games/{game}/shading-attempts/{attempt}/abandon',
                    [ShadingAttemptController::class, 'abandon'],
                );
            });
    });
});
