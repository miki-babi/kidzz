<?php

namespace App\Http\Resources\Api\V1;

use App\Models\Game;
use App\Models\User;
use App\Support\GamePlayPayload;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @property-read Game $game
 * @property-read User|null $user
 */
class GamePlayResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'game' => GamePlayPayload::build($this->resource['game'], $this->resource['user']),
        ];
    }
}
