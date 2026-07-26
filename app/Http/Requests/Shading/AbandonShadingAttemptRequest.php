<?php

namespace App\Http\Requests\Shading;

use App\Models\Game;
use App\Models\GameAttempt;
use Illuminate\Foundation\Http\FormRequest;

class AbandonShadingAttemptRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $game = $this->route('game');
        $attempt = $this->route('attempt');

        return $user !== null
            && $game instanceof Game
            && $attempt instanceof GameAttempt
            && $attempt->user_id === $user->id
            && $attempt->game_id === $game->id;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [];
    }
}
