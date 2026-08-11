<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PaymentApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_create_returns_demo_checkout_metadata()
    {
        $user = User::factory()->create(['onboarded' => true]);

        Sanctum::actingAs($user);

        $this->getJson('/api/pay')
            ->assertOk()
            ->assertJsonPath('price', 9.99)
            ->assertJsonPath('game', null)
            ->assertJsonPath('has_active_account', false);
    }

    public function test_store_marks_account_premium()
    {
        $user = User::factory()->create(['onboarded' => true]);

        Sanctum::actingAs($user);

        $this->postJson('/api/pay', [
            'cardholder_name' => 'Jane Doe',
            'email' => 'jane@example.com',
            'card_number' => '4242424242424242',
            'expiry' => '12/28',
            'cvc' => '123',
        ])
            ->assertOk()
            ->assertJsonPath('tracking.plan_type', 'premium')
            ->assertJsonPath('tracking.is_active', true);

        $this->getJson('/api/pay')
            ->assertJsonPath('has_active_account', true);
    }

    public function test_store_validates_payment_fields()
    {
        $user = User::factory()->create(['onboarded' => true]);

        Sanctum::actingAs($user);

        $this->postJson('/api/pay', [])
            ->assertUnprocessable();
    }

    public function test_index_returns_only_own_trackings()
    {
        $user = User::factory()->create(['onboarded' => true]);
        $other = User::factory()->create(['onboarded' => true]);

        Sanctum::actingAs($user);
        $this->postJson('/api/pay', [
            'cardholder_name' => 'Jane Doe',
            'email' => 'jane@example.com',
            'card_number' => '4242424242424242',
            'expiry' => '12/28',
            'cvc' => '123',
        ])->assertOk();

        Sanctum::actingAs($other);
        $this->getJson('/api/payment-trackings')
            ->assertOk()
            ->assertJsonCount(0, 'trackings');

        Sanctum::actingAs($user);
        $this->getJson('/api/payment-trackings')
            ->assertOk()
            ->assertJsonCount(1, 'trackings')
            ->assertJsonPath('trackings.0.plan_type', 'premium');
    }

    public function test_payment_endpoints_require_authentication()
    {
        $this->getJson('/api/pay')->assertUnauthorized();
        $this->getJson('/api/payment-trackings')->assertUnauthorized();
    }
}
