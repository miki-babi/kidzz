<?php

namespace Tests\Feature\Api;

use App\Enums\GameEngine;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\Skill;
use App\Models\SyncedEvent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SyncStateTest extends TestCase
{
    use RefreshDatabase;

    public function test_state_requires_authentication(): void
    {
        $this->getJson('/api/sync/state')->assertUnauthorized();
    }

    public function test_state_returns_guest_user_shape(): void
    {
        $user = User::factory()->guest()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/sync/state')
            ->assertOk()
            ->assertJsonPath('user.is_guest', true)
            ->assertJsonPath('user.email', null)
            ->assertJsonPath('user.onboarded', false)
            ->assertJsonPath('has_active_premium', false)
            ->assertJsonStructure([
                'parental_controls' => ['schedule_enabled', 'daily_limit_enabled', 'timezone'],
                'skill_scores',
                'events',
                'events_cursor',
                'events_has_more',
            ]);
    }

    public function test_state_returns_linked_user_email(): void
    {
        $user = User::factory()->create(['is_guest' => false, 'email' => 'parent@example.com']);
        Sanctum::actingAs($user);

        $this->getJson('/api/sync/state')
            ->assertOk()
            ->assertJsonPath('user.is_guest', false)
            ->assertJsonPath('user.email', 'parent@example.com');
    }

    public function test_state_includes_skill_scores(): void
    {
        $user = User::factory()->guest()->create();
        Sanctum::actingAs($user);

        $skill = Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'is_scored' => true,
            'max_score' => 3,
        ]);

        $user->scores()->create(['skill_id' => $skill->id, 'score' => 2]);

        $this->getJson('/api/sync/state')
            ->assertOk()
            ->assertJsonPath('skill_scores.0.skill_id', $skill->id)
            ->assertJsonPath('skill_scores.0.skill_slug', 'attention')
            ->assertJsonPath('skill_scores.0.score', 2)
            ->assertJsonPath('skill_scores.0.max_score', 3);
    }

    public function test_events_since_cursor_returns_only_newer_rows(): void
    {
        $user = User::factory()->guest()->create();
        Sanctum::actingAs($user);

        SyncedEvent::query()->create([
            'user_id' => $user->id,
            'client_event_id' => 'evt-first-01',
            'type' => 'game_result',
            'payload' => ['score' => 10],
            'occurred_at' => now(),
        ]);
        $second = SyncedEvent::query()->create([
            'user_id' => $user->id,
            'client_event_id' => 'evt-second-2',
            'type' => 'game_result',
            'payload' => ['score' => 20],
            'occurred_at' => now(),
        ]);

        $all = $this->getJson('/api/sync/state');
        $all->assertOk();
        $this->assertCount(2, $all->json('events'));

        $incremental = $this->getJson('/api/sync/state?since_event_id='.$second->id);
        $incremental->assertOk();
        $this->assertCount(0, $incremental->json('events'));
        $this->assertSame($second->id, $incremental->json('events_cursor'));

        $first = SyncedEvent::query()->where('client_event_id', 'evt-first-01')->firstOrFail();
        $afterFirst = $this->getJson('/api/sync/state?since_event_id='.$first->id);
        $afterFirst->assertOk();
        $this->assertCount(1, $afterFirst->json('events'));
        $this->assertSame('evt-second-2', $afterFirst->json('events.0.client_event_id'));
    }

    public function test_events_are_scoped_to_the_authenticated_user(): void
    {
        $user = User::factory()->guest()->create();
        $other = User::factory()->guest()->create();

        SyncedEvent::query()->create([
            'user_id' => $other->id,
            'client_event_id' => 'evt-other-user',
            'type' => 'game_result',
            'payload' => ['score' => 10],
            'occurred_at' => now(),
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/sync/state')
            ->assertOk()
            ->assertJsonCount(0, 'events');
    }

    public function test_game_completion_via_legacy_endpoint_appears_in_event_stream(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        Sanctum::actingAs($user);

        $game = Game::factory()->create([
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
        ]);

        $this->postJson('/api/games/'.$game->routePath.'/result', [
            'score' => 60,
            'duration' => 45,
        ])->assertOk();

        $response = $this->getJson('/api/sync/state');

        $response->assertOk();
        $events = collect($response->json('events'));

        $this->assertTrue($events->contains('type', 'game_result'));
        $this->assertSame($game->routePath, $events->firstWhere('type', 'game_result')['payload']['game_route']);
    }
}
