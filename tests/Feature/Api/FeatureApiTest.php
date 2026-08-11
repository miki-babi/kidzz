<?php

namespace Tests\Feature\Api;

use App\Models\Game;
use App\Models\PaymentTracking;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class FeatureApiTest extends TestCase
{
    use RefreshDatabase;

    private function onboardedUser(): User
    {
        return User::factory()->create(['onboarded' => true]);
    }

    public function test_results_requires_onboarding(): void
    {
        $user = User::factory()->create(['onboarded' => false]);
        Sanctum::actingAs($user);

        $this->getJson('/api/games/results')->assertForbidden();
    }

    public function test_results_returns_grouped_categories(): void
    {
        $user = $this->onboardedUser();

        Game::query()->create([
            'name' => 'Memory Match',
            'routePath' => 'memory-match',
            'category' => 'Memory',
            'status' => 'active',
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/games/results')
            ->assertOk()
            ->assertJsonCount(1, 'results')
            ->assertJsonPath('results.0.category', 'Memory')
            ->assertJsonPath('results.0.games.0.name', 'Memory Match');
    }

    public function test_parents_dashboard_returns_progress_payload(): void
    {
        $user = $this->onboardedUser();
        UserProfile::query()->create([
            'user_id' => $user->id,
            'child_name' => 'Sara',
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/parents')
            ->assertOk()
            ->assertJsonPath('child_name', 'Sara')
            ->assertJsonStructure([
                'child_name',
                'assessed_at',
                'games_played',
                'tracked_skills',
            ]);
    }

    public function test_parental_controls_show_returns_defaults(): void
    {
        $user = $this->onboardedUser();
        Sanctum::actingAs($user);

        $this->getJson('/api/parents/controls')
            ->assertOk()
            ->assertJsonPath('controls.schedule_enabled', false)
            ->assertJsonPath('controls.daily_limit_minutes', 30)
            ->assertJsonPath('child_name', null)
            ->assertJsonStructure(['play_access']);
    }

    public function test_parental_controls_update_persists(): void
    {
        $user = $this->onboardedUser();
        Sanctum::actingAs($user);

        $this->putJson('/api/parents/controls', [
            'schedule_enabled' => true,
            'schedule_windows' => [
                ['start' => '08:00', 'end' => '12:00'],
            ],
            'daily_limit_enabled' => true,
            'daily_limit_minutes' => 45,
            'timezone' => 'Africa/Addis_Ababa',
        ])
            ->assertOk()
            ->assertJsonPath('message', 'Parental controls saved.');

        $this->assertDatabaseHas('parental_controls', [
            'user_id' => $user->id,
            'schedule_enabled' => true,
            'daily_limit_minutes' => 45,
        ]);
    }

    public function test_pay_checkout_returns_price(): void
    {
        $user = $this->onboardedUser();
        Sanctum::actingAs($user);

        $this->getJson('/api/pay')
            ->assertOk()
            ->assertJsonPath('price', 9.99)
            ->assertJsonPath('has_active_account', false);
    }

    public function test_pay_store_creates_premium_tracking(): void
    {
        $user = $this->onboardedUser();
        Sanctum::actingAs($user);

        $this->postJson('/api/pay', [
            'cardholder_name' => 'Sara Parent',
            'email' => $user->email,
            'card_number' => '4242424242424242',
            'expiry' => '12/30',
            'cvc' => '123',
        ])
            ->assertOk()
            ->assertJsonPath('message', 'Payment completed. Your premium access is now active.');

        $this->assertDatabaseHas('payment_trackings', [
            'user_id' => $user->id,
            'plan_type' => 'premium',
            'is_active' => true,
        ]);
    }

    public function test_payment_trackings_returns_own_records_only(): void
    {
        $user = $this->onboardedUser();
        $otherUser = User::factory()->create(['onboarded' => true]);

        PaymentTracking::query()->create([
            'user_id' => $user->id,
            'plan_type' => 'premium',
            'is_active' => true,
        ]);
        PaymentTracking::query()->create([
            'user_id' => $otherUser->id,
            'plan_type' => 'free',
            'is_active' => false,
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/payment-trackings')
            ->assertOk()
            ->assertJsonCount(1, 'trackings')
            ->assertJsonPath('trackings.0.user_id', $user->id);
    }

    public function test_payment_tracking_cannot_update_others_record(): void
    {
        $user = $this->onboardedUser();
        $otherUser = User::factory()->create(['onboarded' => true]);

        $tracking = PaymentTracking::query()->create([
            'user_id' => $otherUser->id,
            'plan_type' => 'free',
            'is_active' => false,
        ]);

        Sanctum::actingAs($user);

        $this->patchJson("/api/payment-trackings/{$tracking->id}", [
            'plan_type' => 'premium',
            'is_active' => true,
        ])->assertForbidden();
    }

    public function test_settings_profile_update_success(): void
    {
        $user = $this->onboardedUser();
        Sanctum::actingAs($user);

        $this->patchJson('/api/settings/profile', [
            'name' => 'Updated Name',
            'email' => $user->email,
        ])
            ->assertOk()
            ->assertJsonPath('message', 'Profile updated.');

        $this->assertSame('Updated Name', $user->fresh()->name);
    }

    public function test_settings_profile_delete_success(): void
    {
        $user = $this->onboardedUser();
        Sanctum::actingAs($user);

        $this->deleteJson('/api/settings/profile')->assertOk();

        $this->assertDatabaseMissing('users', ['id' => $user->id]);
    }

    public function test_settings_password_update_success(): void
    {
        $user = $this->onboardedUser();
        Sanctum::actingAs($user);

        $this->putJson('/api/settings/password', [
            'current_password' => 'password',
            'password' => 'new-password-123',
            'password_confirmation' => 'new-password-123',
        ])
            ->assertOk()
            ->assertJsonPath('message', 'Password updated.');

        $this->assertTrue(Hash::check('new-password-123', $user->fresh()->password));
    }

    public function test_forgot_password_sends_reset_link(): void
    {
        $user = User::factory()->create();

        $status = Password::broker()->sendResetLink(['email' => $user->email]);

        $this->assertSame(Password::RESET_LINK_SENT, $status);
    }

    public function test_reset_password_route_guarded_by_auth(): void
    {
        $user = $this->onboardedUser();
        Sanctum::actingAs($user);

        $this->postJson('/api/auth/password/confirm', [
            'password' => 'password',
        ])->assertOk();
    }

    public function test_confirm_password_fails_with_wrong_password(): void
    {
        $user = $this->onboardedUser();
        Sanctum::actingAs($user);

        $this->postJson('/api/auth/password/confirm', [
            'password' => 'wrong-password',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['password']);
    }

    public function test_resend_verification_reports_when_already_verified(): void
    {
        $user = $this->onboardedUser();
        Sanctum::actingAs($user);

        $this->postJson('/api/auth/email/resend')
            ->assertOk()
            ->assertJsonPath('message', 'Email already verified.');
    }

    public function test_sdui_screen_returns_server_driven_payload(): void
    {
        $user = $this->onboardedUser();
        UserProfile::query()->create([
            'user_id' => $user->id,
            'child_name' => 'Sara',
        ]);

        Game::query()->create([
            'name' => 'Memory Match',
            'routePath' => 'memory-match',
            'category' => 'Memory',
            'engine' => 'matching',
            'status' => 'active',
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/sdui/dashboard')
            ->assertOk()
            ->assertJsonPath('child_name', 'Sara')
            ->assertJsonPath('is_kid_mode', true)
            ->assertJsonStructure(['type', 'title', 'children']);
    }

    public function test_sdui_game_engine_returns_definition(): void
    {
        $user = $this->onboardedUser();

        $game = Game::query()->create([
            'name' => 'Memory Match',
            'routePath' => 'memory-match',
            'category' => 'Memory',
            'engine' => 'matching',
            'status' => 'active',
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/sdui/games/memory-match/matching')
            ->assertOk()
            ->assertJsonPath('type', "{$game->id}-matching")
            ->assertJsonPath('title', 'Memory Match');
    }
}
