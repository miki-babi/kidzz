<?php

namespace App\Services\Auth;

use Illuminate\Support\Facades\Http;
use Laravel\Socialite\Two\User as SocialiteUser;
use RuntimeException;

class GoogleIdTokenVerifier
{
    private const TOKENINFO_URL = 'https://oauth2.googleapis.com/tokeninfo';

    private const VALID_ISSUERS = [
        'accounts.google.com',
        'https://accounts.google.com',
    ];

    public function verify(string $idToken): SocialiteUser
    {
        $response = Http::get(self::TOKENINFO_URL, [
            'id_token' => $idToken,
        ]);

        if (! $response->successful()) {
            throw new RuntimeException('Invalid Google ID token.');
        }

        /** @var array<string, mixed> $payload */
        $payload = $response->json();

        $audience = $payload['aud'] ?? null;
        $expectedAudience = config('services.google.client_id');

        if ($audience === null || $expectedAudience === null || $audience !== $expectedAudience) {
            throw new RuntimeException('Google ID token audience mismatch.');
        }

        $issuer = $payload['iss'] ?? null;

        if ($issuer === null || ! in_array($issuer, self::VALID_ISSUERS, true)) {
            throw new RuntimeException('Google ID token issuer is invalid.');
        }

        $googleId = $payload['sub'] ?? null;
        $email = $payload['email'] ?? null;

        if ($googleId === null || $email === null) {
            throw new RuntimeException('Google did not return the required user information.');
        }

        return (new SocialiteUser)->setRaw($payload)->map([
            'id' => $googleId,
            'nickname' => null,
            'name' => $payload['name'] ?? strstr($email, '@', true),
            'email' => $email,
            'avatar' => $payload['picture'] ?? null,
        ]);
    }
}
