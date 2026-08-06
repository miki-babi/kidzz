<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Fortify\TwoFactorAuthenticationProvider;
use Laravel\Sanctum\Sanctum;
use PragmaRX\Google2FA\Google2FA;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_confirm_password_validates_current_password()
    {
        $user = User::factory()->create([
            'password' => bcrypt('secret123'),
        ]);

        Sanctum::actingAs($user);

        $this->postJson('/api/auth/password/confirm', ['password' => 'wrong'])
            ->assertUnprocessable();

        $this->postJson('/api/auth/password/confirm', ['password' => 'secret123'])
            ->assertOk()
            ->assertJsonPath('confirmed', true);
    }

    public function test_confirm_password_requires_authentication()
    {
        $this->postJson('/api/auth/password/confirm')->assertUnauthorized();
    }

    public function test_resend_verification_sends_notification()
    {
        $user = User::factory()->unverified()->create();

        Sanctum::actingAs($user);

        $this->postJson('/api/auth/email/resend')
            ->assertOk()
            ->assertJsonPath('message', 'Verification link sent to your email address.');
    }

    public function test_resend_verification_reports_already_verified()
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $this->postJson('/api/auth/email/resend')
            ->assertOk()
            ->assertJsonPath('message', 'Email already verified.');
    }

    public function test_login_requires_two_factor_when_enabled()
    {
        $provider = app(TwoFactorAuthenticationProvider::class);

        $user = User::factory()->create([
            'password' => bcrypt('secret123'),
            'two_factor_secret' => encrypt($provider->generateSecretKey()),
            'two_factor_confirmed_at' => now(),
        ]);

        $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'secret123',
        ])
            ->assertOk()
            ->assertJsonPath('two_factor_required', true)
            ->assertJsonMissingPath('token');
    }

    public function test_two_factor_challenge_issues_token_for_valid_code()
    {
        $provider = app(TwoFactorAuthenticationProvider::class);
        $secret = $provider->generateSecretKey();

        $user = User::factory()->create([
            'password' => bcrypt('secret123'),
            'two_factor_secret' => encrypt($secret),
            'two_factor_confirmed_at' => now(),
        ]);

        $this->postJson('/api/auth/two-factor-challenge', [
            'email' => $user->email,
            'code' => app(Google2FA::class)->getCurrentOtp($secret),
        ])
            ->assertOk()
            ->assertJsonStructure(['token', 'user']);
    }

    public function test_two_factor_challenge_rejects_invalid_code()
    {
        $provider = app(TwoFactorAuthenticationProvider::class);
        $secret = $provider->generateSecretKey();

        $user = User::factory()->create([
            'password' => bcrypt('secret123'),
            'two_factor_secret' => encrypt($secret),
            'two_factor_confirmed_at' => now(),
        ]);

        $this->postJson('/api/auth/two-factor-challenge', [
            'email' => $user->email,
            'code' => '000000',
        ])->assertUnprocessable();
    }
}
