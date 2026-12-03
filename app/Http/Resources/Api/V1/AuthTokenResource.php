<?php

namespace App\Http\Resources\Api\V1;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @property-read string|null $token
 * @property-read bool $twoFactorRequired
 * @property-read User $user
 */
class AuthTokenResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'token' => $this->resource['token'],
            'two_factor_required' => $this->resource['two_factor_required'],
            'user' => UserResource::make($this->resource['user'])->resolve($request),
        ];
    }
}
