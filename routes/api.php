<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\GameController;
use App\Http\Controllers\Api\OnboardingController;
use App\Http\Controllers\Api\ParentsController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Shading\ShadingAttemptController;
use App\Http\Controllers\SduiController;
use Illuminate\Support\Facades\Route;

Route::middleware('web')->group(function () {
    Route::get('/sdui/screens/{screenName}', [SduiController::class, 'getScreen']);
    Route::get('/sdui/games/{gameId}/engine/{engineType}', [SduiController::class, 'getGameEngine']);
});

Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
    Route::post('/two-factor-challenge', [AuthController::class, 'twoFactorChallenge']);
    Route::get('/google/redirect', [AuthController::class, 'googleRedirect'])->middleware('web');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/user', [AuthController::class, 'user']);
        Route::post('/email/resend', [AuthController::class, 'resendVerification']);
        Route::post('/password/confirm', [AuthController::class, 'confirmPassword']);
    });
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/onboarding', [OnboardingController::class, 'index']);
    Route::post('/onboarding', [OnboardingController::class, 'store']);
    Route::get('/games/results', [GameController::class, 'results']);
    Route::get('/games/{game}', [GameController::class, 'show']);
    Route::post('/games/{game}/result', [GameController::class, 'storeResult']);
    Route::get('/games', [GameController::class, 'index']);

    Route::scopeBindings()
        ->middleware('throttle:shading-gameplay')
        ->group(function () {
            Route::post('/games/{game}/shading-attempts', [ShadingAttemptController::class, 'store']);
            Route::post('/games/{game}/shading-attempts/{attempt}/checks', [ShadingAttemptController::class, 'storeCheck']);
            Route::patch('/games/{game}/shading-attempts/{attempt}/abandon', [ShadingAttemptController::class, 'abandon']);
        });
    Route::get('/parents/overview', [ParentsController::class, 'overview']);
    Route::get('/parents/controls', [ParentsController::class, 'controls']);
    Route::put('/parents/controls', [ParentsController::class, 'update']);
    Route::get('/parents/play-access', [ParentsController::class, 'playAccess']);
    Route::get('/pay', [PaymentController::class, 'create']);
    Route::post('/pay', [PaymentController::class, 'store']);
    Route::get('/payment-trackings', [PaymentController::class, 'index']);
    Route::post('/payment-trackings', [PaymentController::class, 'storeTracking']);
});
