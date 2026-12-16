<?php

namespace App\Http\Controllers\Api;

use App\Actions\Auth\LinkGuestAccount;
use App\Exceptions\AccountLinkConflictException;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\UserResource;
use App\Models\User;
use App\Services\Auth\GoogleIdTokenVerifier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class LinkAccountController extends Controller
{
    public function __construct(
        private LinkGuestAccount $linkGuestAccount,
        private GoogleIdTokenVerifier $googleIdTokenVerifier,
    ) {}

    public function store(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        if (! $user->is_guest) {
            throw ValidationException::withMessages([
                'account' => ['This account is already linked.'],
            ]);
        }

        $validated = $request->validate([
            'mode' => ['required', 'string', 'in:register,google'],
            'name' => ['required_if:mode,register', 'string', 'max:255'],
            'email' => ['required_if:mode,register', 'string', 'email', 'max:255'],
            'password' => ['required_if:mode,register', 'string', 'confirmed'],
            'password_confirmation' => ['required_if:mode,register', 'string'],
            'id_token' => ['required_if:mode,google', 'string'],
        ]);

        try {
            if ($validated['mode'] === 'register') {
                $user = $this->linkGuestAccount->withPassword($user, $validated);
            } else {
                $googleUser = $this->googleIdTokenVerifier->verify($validated['id_token']);
                $user = $this->linkGuestAccount->withGoogle($user, $googleUser);
            }
        } catch (AccountLinkConflictException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
                'merge_required' => true,
            ], 409);
        } catch (RuntimeException) {
            throw ValidationException::withMessages([
                'id_token' => ['Google sign-in failed. Please try again.'],
            ]);
        }

        return UserResource::make($user->refresh())->response();
    }
}
