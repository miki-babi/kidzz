<?php

namespace App\Http\Resources\Api\V1;

use App\Models\User;
use App\Support\GameResultsPayload;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @property-read User $user
 */
class GameResultsResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'results' => GameResultsPayload::forUser($this->resource['user']),
        ];
    }
}
