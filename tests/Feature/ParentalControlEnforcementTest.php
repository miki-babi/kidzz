<?php

namespace Tests\Feature;

use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\GameHistory;
use App\Models\GameScore;
use App\Models\ParentalControl;
use App\Models\User;
use App\Services\ParentalControlService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ParentalControlEnforcementTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_includes_play_access_when_controls_off(): void
    {
        $user = User::factory()->create(['onboarded' => true]);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('play_access.allowed', true)
                ->where('play_access.reason', null)
            );
    }

    public function test_game_show_allowed_when_controls_are_disabled(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = $this->createActiveGame();

        ParentalControl::factory()->create([
            'user_id' => $user->id,
            'schedule_enabled' => false,
            'daily_limit_enabled' => false,
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/show')
                ->where('game.routePath', $game->routePath)
            );
    }

    public function test_game_show_blocked_outside_schedule_window(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-07-13 10:00:00', 'UTC'));

        $user = User::factory()->create(['onboarded' => true]);
        $game = $this->createActiveGame();

        ParentalControl::factory()
            ->withSchedule('16:00', '19:00')
            ->create([
                'user_id' => $user->id,
                'timezone' => 'UTC',
            ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertRedirect(route('dashboard'));

        Carbon::setTestNow();
    }

    public function test_game_show_allowed_inside_schedule_window(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-07-13 17:00:00', 'UTC'));

        $user = User::factory()->create(['onboarded' => true]);
        $game = $this->createActiveGame();

        ParentalControl::factory()
            ->withSchedule('16:00', '19:00')
            ->create([
                'user_id' => $user->id,
                'timezone' => 'UTC',
            ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk();

        Carbon::setTestNow();
    }

    public function test_game_show_blocked_when_daily_limit_reached(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-07-13 12:00:00', 'UTC'));

        $user = User::factory()->create(['onboarded' => true]);
        $game = $this->createActiveGame();

        ParentalControl::factory()
            ->withDailyLimit(10)
            ->create([
                'user_id' => $user->id,
                'timezone' => 'UTC',
            ]);

        $gameScore = GameScore::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'score' => 50,
            'hint_used' => false,
        ]);

        GameHistory::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'game_score_id' => $gameScore->id,
            'played_at' => now(),
            'duration' => 600,
            'session_score' => 50,
            'hint_count' => 0,
            'retry_count' => 0,
            'regression_applied' => 0,
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertRedirect(route('dashboard'));

        Carbon::setTestNow();
    }

    public function test_game_show_allowed_when_daily_limit_has_remaining_time(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-07-13 12:00:00', 'UTC'));

        $user = User::factory()->create(['onboarded' => true]);
        $game = $this->createActiveGame();

        ParentalControl::factory()
            ->withDailyLimit(30)
            ->create([
                'user_id' => $user->id,
                'timezone' => 'UTC',
            ]);

        $gameScore = GameScore::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'score' => 50,
            'hint_used' => false,
        ]);

        GameHistory::query()->create([
            'user_id' => $user->id,
            'game_id' => $game->id,
            'game_score_id' => $gameScore->id,
            'played_at' => now(),
            'duration' => 300,
            'session_score' => 50,
            'hint_count' => 0,
            'retry_count' => 0,
            'regression_applied' => 0,
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk();

        $status = app(ParentalControlService::class)->statusFor($user);

        $this->assertTrue($status['allowed']);
        $this->assertSame(1500, $status['remaining_seconds']);

        Carbon::setTestNow();
    }

    public function test_overnight_schedule_allows_play_after_midnight(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-07-13 02:00:00', 'UTC'));

        $user = User::factory()->create(['onboarded' => true]);
        $game = $this->createActiveGame();

        ParentalControl::factory()
            ->withSchedule('20:00', '08:00')
            ->create([
                'user_id' => $user->id,
                'timezone' => 'UTC',
            ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk();

        Carbon::setTestNow();
    }

    public function test_game_show_allowed_inside_second_schedule_window(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-07-13 10:00:00', 'UTC'));

        $user = User::factory()->create(['onboarded' => true]);
        $game = $this->createActiveGame();

        ParentalControl::factory()
            ->withSchedule([
                ['start' => '09:00', 'end' => '11:00'],
                ['start' => '16:00', 'end' => '19:00'],
            ])
            ->create([
                'user_id' => $user->id,
                'timezone' => 'UTC',
            ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk();

        Carbon::setTestNow();
    }

    public function test_game_show_blocked_between_multiple_schedule_windows(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-07-13 13:00:00', 'UTC'));

        $user = User::factory()->create(['onboarded' => true]);
        $game = $this->createActiveGame();

        ParentalControl::factory()
            ->withSchedule([
                ['start' => '09:00', 'end' => '11:00'],
                ['start' => '16:00', 'end' => '19:00'],
            ])
            ->create([
                'user_id' => $user->id,
                'timezone' => 'UTC',
            ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertRedirect(route('dashboard'));

        Carbon::setTestNow();
    }

    public function test_dashboard_reports_blocked_play_access(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-07-13 10:00:00', 'UTC'));

        $user = User::factory()->create(['onboarded' => true]);

        ParentalControl::factory()
            ->withSchedule('16:00', '19:00')
            ->create([
                'user_id' => $user->id,
                'timezone' => 'UTC',
            ]);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('play_access.allowed', false)
                ->where('play_access.reason', ParentalControlService::REASON_OUTSIDE_SCHEDULE)
            );

        Carbon::setTestNow();
    }

    private function createActiveGame(): Game
    {
        return Game::query()->create([
            'name' => 'Tap Star',
            'routePath' => 'tap-star',
            'status' => GameStatus::Active,
        ]);
    }
}
