<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\GameController;
use App\Http\Controllers\Api\OnboardingController;
use App\Http\Controllers\Api\ParentalControlsController;
use App\Http\Controllers\Api\ParentsController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\PaymentTrackingController;
use App\Http\Controllers\Api\SduiController;
use App\Http\Controllers\Api\Settings\ProfileController;
use App\Http\Controllers\Api\Settings\SecurityController;
use App\Http\Controllers\Shading\ShadingAttemptController;
use App\Http\Middleware\EnsureApiOnboarded;
use App\Http\Middleware\EnsureApiPlayAccess;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function (): void {
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:login');
    Route::post('/two-factor-challenge', [AuthController::class, 'twoFactorChallenge'])
        ->middleware('throttle:login');
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:login');
    Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:login');
    Route::get('/google/redirect', [AuthController::class, 'googleRedirect'])->middleware('web');

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/user', [AuthController::class, 'user']);
        Route::post('/email/resend', [AuthController::class, 'resendVerification']);
        Route::post('/password/confirm', [AuthController::class, 'confirmPassword']);
    });
});

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/onboarding', [OnboardingController::class, 'getQuestions']);
    Route::post('/onboarding', [OnboardingController::class, 'store']);
});

Route::middleware(['auth:sanctum', EnsureApiOnboarded::class])->group(function (): void {
    Route::get('/dashboard', [DashboardController::class, 'index']);

    Route::get('/games', [GameController::class, 'index']);
    Route::get('/games/results', [GameController::class, 'results']);

    Route::get('/parents', [ParentsController::class, 'index']);
    Route::get('/parents/controls', [ParentalControlsController::class, 'show']);
    Route::put('/parents/controls', [ParentalControlsController::class, 'update']);

    Route::get('/pay', [PaymentController::class, 'checkout']);
    Route::post('/pay', [PaymentController::class, 'store']);
    Route::get('/payment-trackings', [PaymentTrackingController::class, 'index']);
    Route::post('/payment-trackings', [PaymentTrackingController::class, 'store']);
    Route::patch('/payment-trackings/{paymentTracking}', [PaymentTrackingController::class, 'update']);

    Route::get('/settings/profile', [ProfileController::class, 'show']);
    Route::patch('/settings/profile', [ProfileController::class, 'update']);
    Route::delete('/settings/profile', [ProfileController::class, 'destroy']);
    Route::get('/settings/security', [SecurityController::class, 'show']);
    Route::put('/settings/password', [SecurityController::class, 'updatePassword']);

    Route::get('/sdui/games/{game}/{engineType}', [SduiController::class, 'gameEngine']);
    Route::get('/sdui/{screen}', [SduiController::class, 'show']);

    Route::scopeBindings()
        ->middleware('throttle:shading-gameplay')
        ->group(function (): void {
            Route::post('/games/{game}/shading-attempts', [ShadingAttemptController::class, 'store']);
            Route::post('/games/{game}/shading-attempts/{attempt}/checks', [ShadingAttemptController::class, 'storeCheck']);
            Route::patch('/games/{game}/shading-attempts/{attempt}/abandon', [ShadingAttemptController::class, 'abandon']);
        });

    Route::middleware(EnsureApiPlayAccess::class)->group(function (): void {
        Route::get('/games/{game}', [GameController::class, 'show']);
        Route::post('/games/{game}/hint-used', [GameController::class, 'markHintUsed']);
        Route::post('/games/{game}/result', [GameController::class, 'storeResult']);
    });
});
