<?php

namespace App\Actions\Games\Shading;

use App\Enums\GameAttemptStatus;
use App\Enums\GameEngine;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\GameAttempt;
use App\Models\User;
use App\Services\ParentalControlService;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StartShadingAttempt
{
    public function __construct(
        private ParentalControlService $parentalControlService,
    ) {}

    public function handle(User $user, Game $game): GameAttempt
    {
        $playAccess = $this->parentalControlService->statusFor($user);

        if (! $playAccess['allowed']) {
            throw new HttpResponseException(response()->json([
                'message' => $playAccess['reason'] ?? 'Play is currently blocked.',
                'play_access' => $playAccess,
            ], 403));
        }

        return DB::transaction(function () use ($user, $game): GameAttempt {
            $game = Game::query()->whereKey($game->id)->lockForUpdate()->firstOrFail();

            if ($game->engine !== GameEngine::Shading || $game->status !== GameStatus::Active) {
                throw ValidationException::withMessages([
                    'game' => 'This shading game is not available.',
                ]);
            }

            $version = $game->publishedVersion()->first();

            if ($version === null) {
                throw ValidationException::withMessages([
                    'game' => 'This shading game has not been published yet.',
                ]);
            }

            return GameAttempt::query()
                ->whereBelongsTo($user)
                ->whereBelongsTo($game)
                ->where('game_version_id', $version->id)
                ->where('status', GameAttemptStatus::InProgress)
                ->latest('id')
                ->first()
                ?? GameAttempt::query()->create([
                    'user_id' => $user->id,
                    'game_id' => $game->id,
                    'game_version_id' => $version->id,
                    'status' => GameAttemptStatus::InProgress,
                    'started_at' => now(),
                ]);
        });
    }
}
