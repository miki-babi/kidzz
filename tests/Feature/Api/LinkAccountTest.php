<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LinkAccountTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.google.client_id' => 'test-web-client-id.apps.googleusercontent.com',
        ]);
    }

    public function test_register_mode_links_guest_with_email_and_password(): void
    {
        $guest = User::factory()->guest()->create();
        Sanctum::actingAs($guest);

        $response = $this->postJson('/api/auth/link', [
            'mode' => 'register',
            'name' => 'Parent One',
            'email' => 'parent@example.com',
            'password' => 'secret-password',
            'password_confirmation' => 'secret-password',
        ]);

        $response->assertOk()
            ->assertJsonPath('email', 'parent@example.com')
            ->assertJsonPath('is_guest', false);

        $guest->refresh();

        $this->assertFalse((bool) $guest->is_guest);
        $this->assertSame('parent@example.com', $guest->email);
        $this->assertSame('Parent One', $guest->name);
        $this->assertTrue(Hash::check('secret-password', $guest->password));
    }

    public function test_register_mode_conflict_when_email_belongs_to_another_account(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);
        $guest = User::factory()->guest()->create();
        Sanctum::actingAs($guest);

        $response = $this->postJson('/api/auth/link', [
            'mode' => 'register',
            'name' => 'Parent One',
            'email' => 'taken@example.com',
            'password' => 'secret-password',
            'password_confirmation' => 'secret-password',
        ]);

        $response->assertStatus(409)
            ->assertJsonPath('merge_required', true);

        $this->assertTrue((bool) $guest->refresh()->is_guest);
    }

    public function test_register_mode_validates_input(): void
    {
        Sanctum::actingAs(User::factory()->guest()->create());

        $this->postJson('/api/auth/link', [
            'mode' => 'register',
            'name' => '',
            'email' => 'not-an-email',
        ])->assertUnprocessable();
    }

    public function test_google_mode_links_guest(): void
    {
        Http::fake([
            'oauth2.googleapis.com/tokeninfo*' => Http::response([
                'sub' => 'google-999',
                'email' => 'parent@gmail.com',
                'name' => 'Google Parent',
                'email_verified' => 'true',
                'aud' => 'test-web-client-id.apps.googleusercontent.com',
                'iss' => 'accounts.google.com',
            ]),
        ]);

        $guest = User::factory()->guest()->create();
        Sanctum::actingAs($guest);

        $response = $this->postJson('/api/auth/link', [
            'mode' => 'google',
            'id_token' => 'valid-token',
        ]);

        $response->assertOk()
            ->assertJsonPath('email', 'parent@gmail.com')
            ->assertJsonPath('is_guest', false);

        $guest->refresh();

        $this->assertFalse((bool) $guest->is_guest);
        $this->assertSame('google-999', $guest->google_id);
        $this->assertNotNull($guest->email_verified_at);
    }

    public function test_google_mode_conflict_when_identity_belongs_to_another_account(): void
    {
        User::factory()->create([
            'email' => 'parent@gmail.com',
            'google_id' => 'google-999',
        ]);

        Http::fake([
            'oauth2.googleapis.com/tokeninfo*' => Http::response([
                'sub' => 'google-999',
                'email' => 'parent@gmail.com',
                'name' => 'Google Parent',
                'email_verified' => 'true',
                'aud' => 'test-web-client-id.apps.googleusercontent.com',
                'iss' => 'accounts.google.com',
            ]),
        ]);

        $guest = User::factory()->guest()->create();
        Sanctum::actingAs($guest);

        $response = $this->postJson('/api/auth/link', [
            'mode' => 'google',
            'id_token' => 'valid-token',
        ]);

        $response->assertStatus(409)
            ->assertJsonPath('merge_required', true);

        $this->assertTrue((bool) $guest->refresh()->is_guest);
    }

    public function test_non_guest_cannot_link_again(): void
    {
        Sanctum::actingAs(User::factory()->create(['is_guest' => false]));

        $this->postJson('/api/auth/link', [
            'mode' => 'register',
            'name' => 'x',
            'email' => 'x@example.com',
            'password' => 'secret-password',
            'password_confirmation' => 'secret-password',
        ])->assertUnprocessable();
    }

    public function test_link_requires_authentication(): void
    {
        $this->postJson('/api/auth/link', ['mode' => 'register'])
            ->assertUnauthorized();
    }
}
