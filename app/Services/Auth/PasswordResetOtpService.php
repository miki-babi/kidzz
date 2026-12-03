<?php

namespace App\Services\Auth;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class PasswordResetOtpService
{
    public function generate(string $email): string
    {
        $length = max(4, (int) config('password_reset_otp.length', 6));
        $max = (10 ** $length) - 1;
        $code = str_pad((string) random_int(0, $max), $length, '0', STR_PAD_LEFT);

        Cache::put(
            $this->cacheKey($email),
            hash('sha256', $code),
            now()->addMinutes(max(1, (int) config('password_reset_otp.ttl_minutes', 10))),
        );

        return $code;
    }

    public function verify(string $email, string $otp): bool
    {
        $stored = Cache::get($this->cacheKey($email));

        if (! is_string($stored) || $stored === '') {
            return false;
        }

        return hash_equals($stored, hash('sha256', $otp));
    }

    public function forget(string $email): void
    {
        Cache::forget($this->cacheKey($email));
    }

    private function cacheKey(string $email): string
    {
        $prefix = (string) config('password_reset_otp.cache_prefix', 'password_reset_otp:');

        return $prefix.Str::lower($email);
    }
}
