<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\GameController;
use App\Http\Controllers\Api\OnboardingController;
use App\Http\Controllers\Api\VoiceVerificationController;
use App\Http\Controllers\Shading\ShadingAttemptController;
use App\Http\Middleware\EnsureApiOnboarded;
use App\Http\Middleware\EnsureApiPlayAccess;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function (): void {
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:login');
    Route::post('/two-factor-challenge', [AuthController::class, 'twoFactorChallenge'])
        ->middleware('throttle:login');

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/user', [AuthController::class, 'user']);
    });
});

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/onboarding', [OnboardingController::class, 'show']);
    Route::post('/onboarding', [OnboardingController::class, 'store']);
});

Route::middleware(['auth:sanctum', EnsureApiOnboarded::class])->group(function (): void {
    Route::get('/games', [GameController::class, 'index']);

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
