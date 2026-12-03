<?php

namespace Tests\Feature\Api;

use App\Models\User;
use App\Notifications\PasswordResetOtpNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Laravel\Fortify\Features;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->skipUnlessFortifyHas(Features::resetPasswords());
    }

    public function test_forgot_password_sends_otp_notification(): void
    {
        Notification::fake();

        $user = User::factory()->create([
            'email' => 'kid@example.com',
        ]);

        $response = $this->postJson('/api/auth/forgot-password', [
            'email' => $user->email,
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('message', 'We have emailed your password reset code.');

        Notification::assertSentTo($user, PasswordResetOtpNotification::class);
    }

    public function test_forgot_password_rejects_invalid_email(): void
    {
        $this->postJson('/api/auth/forgot-password', [
            'email' => 'not-an-email',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email'])
            ->assertJsonPath('code', 'validation_error');
    }

    public function test_forgot_password_rejects_unknown_email(): void
    {
        $this->postJson('/api/auth/forgot-password', [
            'email' => 'missing@example.com',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email'])
            ->assertJsonPath('code', 'validation_error');
    }

    public function test_forgot_password_is_available_on_v1_prefix(): void
    {
        Notification::fake();

        $user = User::factory()->create([
            'email' => 'kid@example.com',
        ]);

        $this->postJson('/api/v1/auth/forgot-password', [
            'email' => $user->email,
        ])
            ->assertOk()
            ->assertJsonStructure(['message']);

        Notification::assertSentTo($user, PasswordResetOtpNotification::class);
    }

    public function test_reset_password_succeeds_with_valid_otp(): void
    {
        Notification::fake();

        $user = User::factory()->create([
            'email' => 'kid@example.com',
            'password' => 'OldPassword1!',
        ]);
        $token = $user->createToken('mobile')->plainTextToken;

        $this->postJson('/api/auth/forgot-password', [
            'email' => $user->email,
        ])->assertOk();

        $otp = null;
        Notification::assertSentTo(
            $user,
            PasswordResetOtpNotification::class,
            function (PasswordResetOtpNotification $notification) use (&$otp): bool {
                $otp = $notification->otp;

                return true;
            },
        );

        $this->assertNotNull($otp);

        $this->postJson('/api/auth/reset-password', [
            'email' => $user->email,
            'otp' => $otp,
            'password' => 'NewPassword1!',
            'password_confirmation' => 'NewPassword1!',
        ])
            ->assertOk()
            ->assertJsonPath('message', 'Your password has been reset.');

        $user->refresh();
        $this->assertTrue(Hash::check('NewPassword1!', $user->password));
        $this->assertDatabaseMissing('personal_access_tokens', [
            'tokenable_id' => $user->id,
            'tokenable_type' => User::class,
        ]);

        // OTP cannot be reused.
        $this->postJson('/api/auth/reset-password', [
            'email' => $user->email,
            'otp' => $otp,
            'password' => 'AnotherPassword1!',
            'password_confirmation' => 'AnotherPassword1!',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['otp']);

        unset($token);
    }

    public function test_reset_password_rejects_invalid_otp(): void
    {
        Notification::fake();

        $user = User::factory()->create([
            'email' => 'kid@example.com',
        ]);

        $this->postJson('/api/auth/forgot-password', [
            'email' => $user->email,
        ])->assertOk();

        $this->postJson('/api/auth/reset-password', [
            'email' => $user->email,
            'otp' => '000000',
            'password' => 'NewPassword1!',
            'password_confirmation' => 'NewPassword1!',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['otp'])
            ->assertJsonPath('code', 'validation_error');
    }

    public function test_reset_password_is_available_on_v1_prefix(): void
    {
        Notification::fake();

        $user = User::factory()->create([
            'email' => 'kid@example.com',
            'password' => 'OldPassword1!',
        ]);

        $this->postJson('/api/v1/auth/forgot-password', [
            'email' => $user->email,
        ])->assertOk();

        $otp = null;
        Notification::assertSentTo(
            $user,
            PasswordResetOtpNotification::class,
            function (PasswordResetOtpNotification $notification) use (&$otp): bool {
                $otp = $notification->otp;

                return true;
            },
        );

        $this->postJson('/api/v1/auth/reset-password', [
            'email' => $user->email,
            'otp' => $otp,
            'password' => 'NewPassword1!',
            'password_confirmation' => 'NewPassword1!',
        ])
            ->assertOk()
            ->assertJsonPath('message', 'Your password has been reset.');
    }
}
