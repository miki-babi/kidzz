<?php

namespace App\Actions\Auth;

use App\Models\User;
use Illuminate\Support\Str;

class ProvisionGuestUser
{
    /**
     * Find or create the device-scoped guest account. Idempotent on device_id:
     * repeat calls for the same device return the same guest user.
     */
    public function handle(string $deviceId): User
    {
        $existing = User::query()
            ->where('device_id', $deviceId)
            ->where('is_guest', true)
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
