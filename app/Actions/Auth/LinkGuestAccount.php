<?php

namespace App\Actions\Auth;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Exceptions\AccountLinkConflictException;
use App\Models\User;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Laravel\Socialite\Contracts\User as SocialiteUser;

class LinkGuestAccount
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Attach email+password credentials to the given (guest) user.
     *
     * @param  array<string, mixed>  $input
     *
     * @throws ValidationException
     * @throws AccountLinkConflictException
     */
    public function withPassword(User $user, array $input): User
    {
        Validator::make($input, [
            'name' => $this->nameRules(),
            'email' => ['required', 'string', 'email', 'max:255'],
            'password' => $this->passwordRules(),
        ])->validate();

        $emailInUse = User::query()
            ->whereKeyNot($user->id)
            ->where('email', $input['email'])
            ->exists();

        if ($emailInUse) {
            throw AccountLinkConflictException::emailInUse();
        }

        $user->forceFill([
            'name' => $input['name'],
            'email' => $input['email'],
            'password' => $input['password'],
            'is_guest' => false,
        ])->save();

        return $user;
    }

    /**
     * Attach a verified Google identity to the given (guest) user.
     *
     * @throws ValidationException
     * @throws AccountLinkConflictException when the Google identity or its
     *                                      email already belongs to a different account
     */
    public function withGoogle(User $user, SocialiteUser $googleUser): User
    {
        $googleId = $googleUser->getId();
        $email = $googleUser->getEmail();

        if ($googleId === null || $email === null) {
            throw ValidationException::withMessages([
                'id_token' => ['Google did not return the required user information.'],
            ]);
        }

        $conflict = User::query()
            ->whereKeyNot($user->id)
            ->where(function ($query) use ($googleId, $email): void {
                $query->where('google_id', $googleId)->orWhere('email', $email);
            })
            ->exists();

        if ($conflict) {
            throw AccountLinkConflictException::googleAccountInUse();
        }

        $user->forceFill([
            'name' => $googleUser->getName() ?? strstr($email, '@', true),
            'email' => $email,
            'google_id' => $googleId,
            'is_guest' => false,
        ])->save();

        $raw = $googleUser->getRaw();
        $emailVerified = filter_var($raw['verified_email'] ?? $raw['email_verified'] ?? false, FILTER_VALIDATE_BOOLEAN);

        if ($emailVerified && $user->email_verified_at === null) {
            $user->forceFill(['email_verified_at' => now()])->save();
        }

        return $user;
    }
}
