<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get('/admin/skills')->assertRedirect();
    }

    public function test_non_admin_users_get_forbidden(): void
    {
        $user = User::factory()->create(['is_admin' => false]);

        $this->actingAs($user)
            ->get('/admin/skills')
            ->assertForbidden();
    }

    public function test_admin_users_can_access(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        $this->actingAs($admin)
            ->get('/admin/skills')
            ->assertOk();
    }

    public function test_non_admin_cannot_upload_files(): void
    {
        $user = User::factory()->create(['is_admin' => false]);

        $this->actingAs($user)
            ->postJson('/admin/uploads', [
                'type' => 'voice',
            ])
            ->assertForbidden();
    }
}
