<?php

namespace App\Http\Controllers\Api;

use App\Actions\Auth\ProvisionGuestUser;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\AuthTokenResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GuestAuthController extends Controller
{
    public function __construct(
        private ProvisionGuestUser $provisionGuestUser,
    ) {}

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'device_id' => ['required', 'string', 'min:8', 'max:255'],
            'device_name' => ['sometimes', 'string', 'max:255'],
        ]);

        $user = $this->provisionGuestUser->handle($validated['device_id']);

        return AuthTokenResource::make([
            'token' => $user->createToken($validated['device_name'] ?? 'guest-device')->plainTextToken,
            'two_factor_required' => false,
            'user' => $user,
        ])->response();
    }
}
