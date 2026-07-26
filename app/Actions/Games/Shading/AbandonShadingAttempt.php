<?php

namespace App\Actions\Games\Shading;

use App\Enums\GameAttemptStatus;
use App\Models\Game;
use App\Models\GameAttempt;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AbandonShadingAttempt
{
    public function handle(User $user, Game $game, GameAttempt $attempt): GameAttempt
    {
        return DB::transaction(function () use ($user, $game, $attempt): GameAttempt {
            $attempt = GameAttempt::query()->whereKey($attempt->id)->lockForUpdate()->firstOrFail();

            if ($attempt->user_id !== $user->id || $attempt->game_id !== $game->id) {
                throw ValidationException::withMessages([
                    'attempt' => 'Attempt does not belong to this player or game.',
                ]);
            }

            if ($attempt->status === GameAttemptStatus::InProgress) {
                $attempt->update([
                    'status' => GameAttemptStatus::Abandoned,
                    'ended_at' => now(),
                ]);
            }

            return $attempt->fresh();
        });
    }
}
