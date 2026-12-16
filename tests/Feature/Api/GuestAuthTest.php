<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GuestAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_provisions_new_guest_with_token(): void
    {
        $response = $this->postJson('/api/auth/guest', [
            'device_id' => 'device-abc-12345',
            'device_name' => 'Pixel 8',
        ]);

        $response->assertOk()
            ->assertJsonStructure(['token', 'two_factor_required', 'user' => ['id', 'name', 'is_guest']])
            ->assertJsonPath('two_factor_required', false)
            ->assertJsonPath('user.is_guest', true)
            ->assertJsonPath('user.onboarded', false);

        $user = User::query()->where('device_id', 'device-abc-12345')->first();

        $this->assertNotNull($user);
        $this->assertTrue((bool) $user->is_guest);
        $this->assertNull($user->password);
        $this->assertStringEndsWith('@guest.local', $user->email);
    }

    public function test_guest_provisioning_is_idempotent_on_device_id(): void
    {
        $first = $this->postJson('/api/auth/guest', ['device_id' => 'device-same-0001']);
        $second = $this->postJson('/api/auth/guest', ['device_id' => 'device-same-0001']);

        $first->assertOk();
        $second->assertOk();

        $this->assertSame(
            $first->json('user.id'),
            $second->json('user.id'),
        );

        $this->assertNotSame(
            $first->json('token'),
            $second->json('token'),
            'Each provisioning issues a fresh token for the same guest user.',
        );

        $this->assertSame(1, User::query()->where('device_id', 'device-same-0001')->count());
    }

    public function test_distinct_devices_get_distinct_guests(): void
    {
        $first = $this->postJson('/api/auth/guest', ['device_id' => 'device-aaaa-0001']);
        $second = $this->postJson('/api/auth/guest', ['device_id' => 'device-bbbb-0002']);

        $this->assertNotSame($first->json('user.id'), $second->json('user.id'));
    }

    public function test_device_id_is_required(): void
    {
        $this->postJson('/api/auth/guest', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['device_id']);
    }

    public function test_guest_token_authenticates_requests(): void
    {
        $token = $this->postJson('/api/auth/guest', ['device_id' => 'device-auth-test'])
            ->json('token');

        $this->withToken($token)
            ->getJson('/api/auth/user')
            ->assertOk()
            ->assertJsonPath('is_guest', true);
    }

    public function test_reprovisioning_after_account_link_returns_the_linked_user(): void
    {
        $deviceId = 'device-link-'.str()->uuid()->toString();

        $first = $this->postJson('/api/auth/guest', ['device_id' => $deviceId]);
        $first->assertOk();
        $guestId = $first->json('user.id');

        // Link the guest to a full account — is_guest flips false.
        $token = $first->json('token');
        $this->withToken($token)->postJson('/api/auth/link', [
            'mode' => 'register',
            'name' => 'Parent One',
            'email' => 'parent-'.str()->uuid()->toString().'@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])->assertOk();

        // The token later dies / is lost — re-provisioning with the same
        // device id must return the LINKED account, never a fresh guest,
        // or every subsequently synced event would orphan onto it.
        $second = $this->postJson('/api/auth/guest', ['device_id' => $deviceId]);
        $second->assertOk();
        $this->assertSame($guestId, $second->json('user.id'));
        $this->assertFalse((bool) $second->json('user.is_guest'));
    }
}
