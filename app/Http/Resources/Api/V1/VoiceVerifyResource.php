<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class VoiceVerifyResource extends JsonResource
{
    /**
     * @return array{match: 'yes'|'no', matched: bool, heard: string}
     */
    public function toArray(Request $request): array
    {
        /** @var array{match: 'yes'|'no', matched: bool, heard: string} $payload */
        $payload = $this->resource;

        return $payload;
    }
}
