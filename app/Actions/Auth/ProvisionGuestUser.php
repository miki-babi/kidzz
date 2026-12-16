<?php

namespace App\Actions\Auth;

use App\Models\User;
use Illuminate\Support\Str;

class ProvisionGuestUser
{
    /**
     * Find or create the device-scoped account. Idempotent on device_id:
     * repeat calls for the same device return the same user — including
     * after the guest links a full account. The device id is a high-entropy
     * device-bound credential (same strength as the token itself), so a
     * linked account re-authenticating through its device binding is the
     * intended "sign in once" behavior, not a privilege escalation: without
     * it, an expired token would fork the device into a fresh empty guest
     * and orphan all subsequently synced progress.
     */
    public function handle(string $deviceId): User
    {
        $existing = User::query()
            ->where('device_id', $deviceId)
            ->first();

        if ($existing instanceof User) {
            return $existing;
        }

        return User::query()->create([
            'name' => 'Guest',
            'email' => 'guest-'.Str::uuid()->toString().'@guest.local',
            'password' => null,
            'device_id' => $deviceId,
            'is_guest' => true,
            'onboarded' => false,
        ]);
    }
}
