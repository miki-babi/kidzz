<?php

use App\Http\Controllers\Auth\GoogleAuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DemoPaymentController;
use App\Http\Controllers\GameController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\ParentalControlsController;
use App\Http\Controllers\ParentsController;
use App\Http\Controllers\PaymentTrackingController;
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
        Route::get('/pay', [DemoPaymentController::class, 'create'])->name('pay.create');
        Route::post('/pay', [DemoPaymentController::class, 'store'])->name('pay.store');

        Route::get('/payment-trackings', [PaymentTrackingController::class, 'index'])->name('payment-trackings.index');
        Route::post('/payment-trackings', [PaymentTrackingController::class, 'store'])->name('payment-trackings.store');
        Route::patch('/payment-trackings/{paymentTracking}', [PaymentTrackingController::class, 'update'])->name('payment-trackings.update');
    });
});

require __DIR__.'/settings.php';
