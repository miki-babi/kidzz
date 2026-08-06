<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthTokenTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_issues_sanctum_token(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Kid User',
            'email' => 'newkid@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'device_name' => 'test-phone',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('two_factor_required', false)
            ->assertJsonPath('user.email', 'newkid@example.com')
            ->assertJsonPath('user.name', 'Kid User')
            ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email', 'onboarded']]);

        $this->assertNotEmpty($response->json('token'));
        $this->assertDatabaseHas('users', ['email' => 'newkid@example.com']);
        $this->assertDatabaseCount('personal_access_tokens', 1);
    }

    public function test_register_rejects_invalid_payload(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'Kid User',
            'email' => 'not-an-email',
            'password' => 'password',
            'password_confirmation' => 'mismatch',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_login_issues_sanctum_token(): void
    {
        $user = User::factory()->create([
            'email' => 'kid@example.com',
            'password' => 'password',
            'onboarded' => true,
        ]);

        $response = $this->postJson('/api/auth/login', [
            'email' => 'kid@example.com',
            'password' => 'password',
            'device_name' => 'test-phone',
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('two_factor_required', false)
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonPath('user.email', 'kid@example.com')
            ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email', 'onboarded']]);

        $this->assertNotEmpty($response->json('token'));
        $this->assertDatabaseCount('personal_access_tokens', 1);
    }

    public function test_login_rejects_invalid_credentials(): void
    {
        User::factory()->create([
            'email' => 'kid@example.com',
            'password' => 'password',
        ]);

        $this->postJson('/api/auth/login', [
            'email' => 'kid@example.com',
            'password' => 'wrong-password',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);
    }

    public function test_login_requires_two_factor_when_enabled(): void
    {
        User::factory()->withTwoFactor()->create([
            'email' => 'kid@example.com',
            'password' => 'password',
        ]);

        $this->postJson('/api/auth/login', [
            'email' => 'kid@example.com',
            'password' => 'password',
        ])
            ->assertOk()
            ->assertJsonPath('two_factor_required', true)
            ->assertJsonPath('token', null);

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_authenticated_user_endpoint_returns_profile(): void
    {
        $user = User::factory()->create(['onboarded' => true]);

        Sanctum::actingAs($user);

        $this->getJson('/api/auth/user')
            ->assertOk()
            ->assertJsonPath('id', $user->id)
            ->assertJsonPath('email', $user->email)
            ->assertJsonPath('onboarded', true);
    }

    public function test_logout_revokes_current_token(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $token = $user->createToken('test-phone')->plainTextToken;

        $this->withToken($token)
            ->postJson('/api/auth/logout')
            ->assertOk()
            ->assertJsonPath('message', 'Logged out.');

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_protected_routes_require_authentication(): void
    {
        $this->getJson('/api/games')->assertUnauthorized();
        $this->getJson('/api/auth/user')->assertUnauthorized();
    }
}
