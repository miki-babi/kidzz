<?php

use App\Http\Controllers\Admin\AdminUploadController;
use App\Http\Controllers\Admin\AppAudioController;
use App\Http\Controllers\Admin\GameController;
use App\Http\Controllers\Admin\OnboardingQuestionController;
use App\Http\Controllers\Admin\ScoreController;
use App\Http\Controllers\Admin\SkillController;
use App\Http\Controllers\Admin\UserSearchController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Admin routes
|--------------------------------------------------------------------------
|
| React/Inertia admin. Fully client-side state for every form — no
| server round-trips between keystrokes — with instant uploads through
| the dedicated upload endpoint.
|
*/

Route::redirect('/admin', '/admin/games')->middleware(['auth', 'verified', 'admin']);

Route::middleware(['auth', 'verified', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function (): void {
        Route::post('uploads', [AdminUploadController::class, 'store'])->name('uploads.store');
        Route::get('users/search', UserSearchController::class)->name('users.search');

        Route::resource('skills', SkillController::class)->except('show');
        Route::resource('scores', ScoreController::class)->except('show');
        Route::post('games/bulk', [GameController::class, 'bulk'])->name('games.bulk');
        Route::post('games/{game}/duplicate', [GameController::class, 'duplicate'])->name('games.duplicate');
        Route::resource('games', GameController::class)->except('show');
        Route::resource('onboarding-questions', OnboardingQuestionController::class)
            ->except('show')
            ->parameters(['onboarding-questions' => 'onboardingQuestion']);
        Route::get('app-audio', [AppAudioController::class, 'edit'])->name('app-audio.edit');
        Route::put('app-audio', [AppAudioController::class, 'update'])->name('app-audio.update');
    });
