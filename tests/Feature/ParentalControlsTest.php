<?php

namespace Tests\Feature;

use App\Models\ParentalControl;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ParentalControlsTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_view_parental_controls(): void
    {
        $this->get(route('parents.controls.edit'))
            ->assertRedirect(route('login'));
    }

    public function test_onboarded_parent_can_view_controls_page(): void
    {
        $user = User::factory()->create(['onboarded' => true]);

        UserProfile::query()->create([
            'user_id' => $user->id,
            'child_name' => 'Alex',
            'age' => 6,
        ]);

        $this->actingAs($user)
            ->get(route('parents.controls.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('parents/controls')
                ->where('child_name', 'Alex')
                ->where('controls.schedule_enabled', false)
                ->where('controls.daily_limit_enabled', false)
                ->where('play_access.allowed', true)
                ->has('controls.schedule_windows', 1)
            );
    }

    public function test_parent_can_update_multiple_schedule_windows_and_daily_limit(): void
    {
        $user = User::factory()->create(['onboarded' => true]);

        $this->actingAs($user)
            ->put(route('parents.controls.update'), [
                'schedule_enabled' => true,
                'schedule_windows' => [
                    ['start' => '09:00', 'end' => '11:00'],
                    ['start' => '16:00', 'end' => '19:00'],
                ],
                'daily_limit_enabled' => true,
                'daily_limit_minutes' => 45,
                'timezone' => 'Africa/Addis_Ababa',
            ])
            ->assertRedirect(route('parents.controls.edit'));

        $controls = ParentalControl::query()->where('user_id', $user->id)->first();

        $this->assertNotNull($controls);
        $this->assertTrue($controls->schedule_enabled);
        $this->assertTrue($controls->daily_limit_enabled);
        $this->assertSame(45, $controls->daily_limit_minutes);
        $this->assertSame(
            [
                ['start' => '09:00', 'end' => '11:00'],
                ['start' => '16:00', 'end' => '19:00'],
            ],
            $controls->normalizedScheduleWindows(),
        );
    }

    public function test_schedule_requires_windows_when_enabled(): void
    {
        $user = User::factory()->create(['onboarded' => true]);

        $this->actingAs($user)
            ->from(route('parents.controls.edit'))
            ->put(route('parents.controls.update'), [
                'schedule_enabled' => true,
                'schedule_windows' => [],
                'daily_limit_enabled' => false,
                'daily_limit_minutes' => null,
                'timezone' => 'Africa/Addis_Ababa',
            ])
            ->assertRedirect(route('parents.controls.edit'))
            ->assertSessionHasErrors(['schedule_windows']);
    }

    public function test_daily_limit_requires_minutes_when_enabled(): void
    {
        $user = User::factory()->create(['onboarded' => true]);

        $this->actingAs($user)
            ->from(route('parents.controls.edit'))
            ->put(route('parents.controls.update'), [
                'schedule_enabled' => false,
                'schedule_windows' => [],
                'daily_limit_enabled' => true,
                'daily_limit_minutes' => null,
                'timezone' => 'Africa/Addis_Ababa',
            ])
            ->assertRedirect(route('parents.controls.edit'))
            ->assertSessionHasErrors(['daily_limit_minutes']);
    }

    public function test_window_end_time_must_differ_from_start_time(): void
    {
        $user = User::factory()->create(['onboarded' => true]);

        $this->actingAs($user)
            ->from(route('parents.controls.edit'))
            ->put(route('parents.controls.update'), [
                'schedule_enabled' => true,
                'schedule_windows' => [
                    ['start' => '16:00', 'end' => '16:00'],
                ],
                'daily_limit_enabled' => false,
                'daily_limit_minutes' => null,
                'timezone' => 'Africa/Addis_Ababa',
            ])
            ->assertRedirect(route('parents.controls.edit'))
            ->assertSessionHasErrors(['schedule_windows.0.end']);
    }
}
