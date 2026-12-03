<?php

namespace App\Http\Controllers\Api;

use App\Actions\Auth\AuthenticateGoogleUser;
use App\Actions\Fortify\CreateNewUser;
use App\Actions\Fortify\ResetUserPassword;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\GoogleLoginRequest;
use App\Http\Requests\Api\LoginRequest;
use App\Http\Resources\Api\V1\AuthTokenResource;
use App\Http\Resources\Api\V1\UserResource;
use App\Models\User;
use App\Notifications\PasswordResetOtpNotification;
use App\Services\Auth\GoogleIdTokenVerifier;
use App\Services\Auth\PasswordResetOtpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\TwoFactorAuthenticationProvider;
use RuntimeException;

class AuthController extends Controller
{
    public function register(Request $request, CreateNewUser $creator): JsonResponse
    {
        $deviceName = $request->validate([
            'device_name' => ['sometimes', 'string', 'max:255'],
        ])['device_name'] ?? 'mobile';

        $user = $creator->create($request->all());

        return AuthTokenResource::make([
            'token' => $user->createToken($deviceName)->plainTextToken,
            'two_factor_required' => false,
            'user' => $user,
        ])->response()->setStatusCode(201);
    }

    public function google(
        GoogleLoginRequest $request,
        GoogleIdTokenVerifier $googleIdTokenVerifier,
        AuthenticateGoogleUser $authenticateGoogleUser,
    ): JsonResponse {
        try {
            $googleUser = $googleIdTokenVerifier->verify($request->validated('id_token'));
            $user = $authenticateGoogleUser->authenticate($googleUser);
        } catch (RuntimeException) {
            throw ValidationException::withMessages([
                'id_token' => ['Google sign-in failed. Please try again.'],
            ]);
        }

        $deviceName = $request->validated('device_name') ?? 'mobile';

        return AuthTokenResource::make([
            'token' => $user->createToken($deviceName)->plainTextToken,
            'two_factor_required' => false,
            'user' => $user,
        ])->response();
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
            return AuthTokenResource::make([
                'token' => null,
                'two_factor_required' => true,
                'user' => $user,
            ])->response();
        }

        $deviceName = $request->validated('device_name') ?? 'mobile';

        return AuthTokenResource::make([
            'token' => $user->createToken($deviceName)->plainTextToken,
            'two_factor_required' => false,
            'user' => $user,
        ])->response();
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

        return AuthTokenResource::make([
            'token' => $user->createToken($deviceName)->plainTextToken,
            'two_factor_required' => false,
            'user' => $user,
        ])->response();
    }

    public function forgotPassword(Request $request, PasswordResetOtpService $otpService): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $email = Str::lower($validated['email']);

        /** @var User|null $user */
        $user = User::query()->where('email', $email)->first();

        if ($user === null) {
            throw ValidationException::withMessages([
                'email' => [__('passwords.user')],
            ]);
        }

        $otp = $otpService->generate($email);
        $user->notify(new PasswordResetOtpNotification($otp));

        return response()->json([
            'message' => 'We have emailed your password reset code.',
        ]);
    }

    public function resetPassword(
        Request $request,
        PasswordResetOtpService $otpService,
        ResetUserPassword $resetUserPassword,
    ): JsonResponse {
        $otpLength = max(4, (int) config('password_reset_otp.length', 6));

        $validated = $request->validate([
            'email' => ['required', 'email'],
            'otp' => ['required', 'string', 'size:'.$otpLength],
            'password' => ['required', 'string'],
            'password_confirmation' => ['required', 'string'],
        ]);

        $email = Str::lower($validated['email']);

        /** @var User|null $user */
        $user = User::query()->where('email', $email)->first();

        if ($user === null || ! $otpService->verify($email, $validated['otp'])) {
            throw ValidationException::withMessages([
                'otp' => ['The provided password reset code is invalid or has expired.'],
            ]);
        }

        $resetUserPassword->reset($user, $validated);
        $otpService->forget($email);
        $user->tokens()->delete();

        return response()->json([
            'message' => 'Your password has been reset.',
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
        return UserResource::make($request->user())->response();
    }
}
