<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GoogleAuthTokenTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.google.client_id' => 'test-web-client-id.apps.googleusercontent.com',
        ]);
    }

    public function test_google_login_creates_user_and_issues_sanctum_token(): void
    {
        Http::fake([
            'oauth2.googleapis.com/tokeninfo*' => Http::response([
                'sub' => 'google-123',
                'email' => 'google@example.com',
                'name' => 'Google User',
                'email_verified' => 'true',
                'aud' => 'test-web-client-id.apps.googleusercontent.com',
                'iss' => 'accounts.google.com',
            ]),
        ]);

        $response = $this->postJson('/api/auth/google', [
            'id_token' => 'valid-id-token',
            'device_name' => 'test-phone',
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('two_factor_required', false)
            ->assertJsonPath('user.email', 'google@example.com')
            ->assertJsonPath('user.google_id', 'google-123')
            ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email', 'onboarded']]);

        $this->assertNotEmpty($response->json('token'));
        $this->assertDatabaseHas('users', [
            'email' => 'google@example.com',
            'google_id' => 'google-123',
        ]);
        $this->assertDatabaseCount('personal_access_tokens', 1);
    }

    public function test_google_login_links_existing_user_by_email(): void
    {
        $user = User::factory()->create([
            'email' => 'existing@example.com',
            'google_id' => null,
            'password' => 'password',
        ]);

        Http::fake([
            'oauth2.googleapis.com/tokeninfo*' => Http::response([
                'sub' => 'google-456',
                'email' => 'existing@example.com',
                'name' => 'Existing User',
                'email_verified' => 'true',
                'aud' => 'test-web-client-id.apps.googleusercontent.com',
                'iss' => 'accounts.google.com',
            ]),
        ]);

        $response = $this->postJson('/api/auth/google', [
            'id_token' => 'valid-id-token',
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonPath('user.google_id', 'google-456');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'google_id' => 'google-456',
        ]);
    }

    public function test_google_login_logs_in_existing_user_matched_by_google_id(): void
    {
        $user = User::factory()->create([
            'google_id' => 'google-789',
            'email' => 'linked@example.com',
        ]);

        Http::fake([
            'oauth2.googleapis.com/tokeninfo*' => Http::response([
                'sub' => 'google-789',
                'email' => 'linked@example.com',
                'name' => 'Linked User',
                'email_verified' => 'true',
                'aud' => 'test-web-client-id.apps.googleusercontent.com',
                'iss' => 'accounts.google.com',
            ]),
        ]);

        $response = $this->postJson('/api/auth/google', [
            'id_token' => 'valid-id-token',
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonPath('user.google_id', 'google-789');
    }

    public function test_google_login_rejects_invalid_token(): void
    {
        Http::fake([
            'oauth2.googleapis.com/tokeninfo*' => Http::response([], 400),
        ]);

        $this->postJson('/api/auth/google', [
            'id_token' => 'invalid-id-token',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['id_token']);
    }

    public function test_google_login_rejects_audience_mismatch(): void
    {
        Http::fake([
            'oauth2.googleapis.com/tokeninfo*' => Http::response([
                'sub' => 'google-123',
                'email' => 'google@example.com',
                'name' => 'Google User',
                'email_verified' => 'true',
                'aud' => 'wrong-client-id.apps.googleusercontent.com',
                'iss' => 'accounts.google.com',
            ]),
        ]);

        $this->postJson('/api/auth/google', [
            'id_token' => 'valid-id-token',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['id_token']);
    }

    public function test_google_login_requires_id_token(): void
    {
        $this->postJson('/api/auth/google', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['id_token']);
    }
}
