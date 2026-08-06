<?php

namespace App\Http\Controllers\Api;

use App\Actions\Fortify\CreateNewUser;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\LoginRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\TwoFactorAuthenticationProvider;

class AuthController extends Controller
{
    public function register(Request $request, CreateNewUser $creator): JsonResponse
    {
        $deviceName = $request->validate([
            'device_name' => ['sometimes', 'string', 'max:255'],
        ])['device_name'] ?? 'mobile';

        $user = $creator->create($request->all());

        return response()->json([
            'token' => $user->createToken($deviceName)->plainTextToken,
            'two_factor_required' => false,
            'user' => $this->userPayload($user),
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        /** @var User|null $user */
        $user = User::query()->where('email', $request->validated('email'))->first();

        if ($user === null || $user->password === null || ! Hash::check($request->validated('password'), $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        if ($user->two_factor_confirmed_at !== null) {
            return response()->json([
                'token' => null,
                'two_factor_required' => true,
                'user' => $this->userPayload($user),
            ]);
        }

        $deviceName = $request->validated('device_name') ?? 'mobile';

        return response()->json([
            'token' => $user->createToken($deviceName)->plainTextToken,
            'two_factor_required' => false,
            'user' => $this->userPayload($user),
        ]);
    }

    public function twoFactorChallenge(Request $request, TwoFactorAuthenticationProvider $provider): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'code' => ['required', 'string'],
            'device_name' => ['sometimes', 'string', 'max:255'],
        ]);

        /** @var User|null $user */
        $user = User::query()->where('email', $validated['email'])->first();

        if (
            $user === null
            || $user->two_factor_secret === null
            || $user->two_factor_confirmed_at === null
        ) {
            throw ValidationException::withMessages([
                'email' => ['Unable to complete two-factor authentication.'],
            ]);
        }

        $valid = $provider->verify(
            decrypt($user->two_factor_secret),
            $validated['code'],
        );

        if (! $valid) {
            $recoveryCodes = $user->recoveryCodes();

            if (! in_array($validated['code'], $recoveryCodes, true)) {
                throw ValidationException::withMessages([
                    'code' => ['The provided two-factor code is invalid.'],
                ]);
            }

            $user->replaceRecoveryCode($validated['code']);
        }

        $deviceName = $validated['device_name'] ?? 'mobile';

        return response()->json([
            'token' => $user->createToken($deviceName)->plainTextToken,
            'two_factor_required' => false,
            'user' => $this->userPayload($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json([
            'message' => 'Logged out.',
        ]);
    }

    public function user(Request $request): JsonResponse
    {
        return response()->json($this->userPayload($request->user()));
    }

    /**
     * @return array<string, mixed>
     */
    private function userPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'google_id' => $user->google_id,
            'email_verified_at' => $user->email_verified_at?->toIso8601String(),
            'onboarded' => (bool) $user->onboarded,
            'is_admin' => (bool) $user->is_admin,
            'created_at' => $user->created_at?->toIso8601String(),
            'updated_at' => $user->updated_at?->toIso8601String(),
        ];
    }
}
