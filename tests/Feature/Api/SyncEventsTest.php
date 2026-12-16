<?php

namespace Tests\Feature\Api;

use App\Enums\GameEngine;
use App\Enums\GameStatus;
use App\Enums\OnboardingQuestionType;
use App\Models\Game;
use App\Models\GameAttempt;
use App\Models\GameHistory;
use App\Models\GameRegion;
use App\Models\GameVersion;
use App\Models\OnboardingQuestion;
use App\Models\Skill;
use App\Models\SyncedEvent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SyncEventsTest extends TestCase
{
    use RefreshDatabase;

    private function makeGame(array $overrides = []): Game
    {
        return Game::factory()->create(array_merge([
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
        ], $overrides));
    }

    public function test_events_requires_authentication(): void
    {
        $this->postJson('/api/sync/events', ['events' => []])->assertUnauthorized();
    }

    public function test_applies_game_result_event(): void
    {
        $user = User::factory()->guest()->create();
        Sanctum::actingAs($user);
        $game = $this->makeGame();

        $response = $this->postJson('/api/sync/events', [
            'events' => [[
                'client_event_id' => 'evt-0000-0001',
                'type' => 'game_result',
                'occurred_at' => '2026-12-01T10:00:00Z',
                'payload' => [
                    'game_route' => $game->routePath,
                    'score' => 80,
                    'duration' => 120,
                    'hint_count' => 0,
                    'retry_count' => 0,
                ],
            ]],
        ]);

        $response->assertOk()
            ->assertJsonPath('results.0.client_event_id', 'evt-0000-0001')
            ->assertJsonPath('results.0.status', 'applied');

        $this->assertDatabaseHas('game_histories', [
            'user_id' => $user->id,
            'game_id' => $game->id,
            'session_score' => 80,
            'duration' => 120,
        ]);

        $this->assertDatabaseHas('game_scores', [
            'user_id' => $user->id,
            'game_id' => $game->id,
            'score' => 80,
        ]);

        $this->assertDatabaseHas('synced_events', [
            'user_id' => $user->id,
            'client_event_id' => 'evt-0000-0001',
            'type' => 'game_result',
        ]);

        $history = GameHistory::query()->where('user_id', $user->id)->first();
        $this->assertSame('2026-12-01 10:00:00', $history->played_at?->format('Y-m-d H:i:s'));
    }

    public function test_replay_is_duplicate_free(): void
    {
        $user = User::factory()->guest()->create();
        Sanctum::actingAs($user);
        $game = $this->makeGame();

        $event = [
            'client_event_id' => 'evt-replay-01',
            'type' => 'game_result',
            'occurred_at' => '2026-12-01T10:00:00Z',
            'payload' => [
                'game_route' => $game->routePath,
                'score' => 80,
                'duration' => 120,
            ],
        ];

        $this->postJson('/api/sync/events', ['events' => [$event]])->assertOk();
        $response = $this->postJson('/api/sync/events', ['events' => [$event]]);

        $response->assertOk()
            ->assertJsonPath('results.0.status', 'duplicate');

        $this->assertSame(1, GameHistory::query()->where('user_id', $user->id)->count());
        $this->assertSame(1, SyncedEvent::query()->where('user_id', $user->id)->count());
    }

    public function test_skill_awards_applied_from_game_config(): void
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

        $game = $this->makeGame([
            'skill_awards' => [['skill_id' => $skill->id, 'award' => 2]],
        ]);

        $this->postJson('/api/sync/events', [
            'events' => [[
                'client_event_id' => 'evt-award-001',
                'type' => 'game_result',
                'occurred_at' => '2026-12-01T10:00:00Z',
                'payload' => [
                    'game_route' => $game->routePath,
                    'score' => 100,
                    'duration' => 60,
                ],
            ]],
        ])->assertOk();

        $this->assertDatabaseHas('scores', [
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 2,
        ]);
    }

    public function test_unknown_game_route_yields_per_event_error_without_failing_batch(): void
    {
        $user = User::factory()->guest()->create();
        Sanctum::actingAs($user);
        $game = $this->makeGame();

        $response = $this->postJson('/api/sync/events', [
            'events' => [
                [
                    'client_event_id' => 'evt-bad-game',
                    'type' => 'game_result',
                    'occurred_at' => '2026-12-01T09:00:00Z',
                    'payload' => ['game_route' => 'nonexistent-game', 'score' => 50, 'duration' => 30],
                ],
                [
                    'client_event_id' => 'evt-good-game',
                    'type' => 'game_result',
                    'occurred_at' => '2026-12-01T10:00:00Z',
                    'payload' => ['game_route' => $game->routePath, 'score' => 50, 'duration' => 30],
                ],
            ],
        ]);

        $response->assertOk()
            ->assertJsonPath('results.0.status', 'error')
            ->assertJsonPath('results.1.status', 'applied');

        $this->assertSame(1, GameHistory::query()->where('user_id', $user->id)->count());
    }

    public function test_events_applied_in_occurred_at_order_regardless_of_submission_order(): void
    {
        $user = User::factory()->guest()->create();
        Sanctum::actingAs($user);

        Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'is_scored' => true,
            'max_score' => 3,
        ]);

        $game = $this->makeGame();

        $later = [
            'client_event_id' => 'evt-later-001',
            'type' => 'game_result',
            'occurred_at' => '2026-12-01T11:00:00Z',
            'payload' => ['game_route' => $game->routePath, 'score' => 100, 'duration' => 60],
        ];
        $earlier = [
            'client_event_id' => 'evt-earlier-01',
            'type' => 'game_result',
            'occurred_at' => '2026-12-01T10:00:00Z',
            'payload' => ['game_route' => $game->routePath, 'score' => 100, 'duration' => 60],
        ];

        // Submit out of order — later event first.
        $response = $this->postJson('/api/sync/events', ['events' => [$later, $earlier]]);

        $response->assertOk()
            ->assertJsonPath('results.0.status', 'applied')
            ->assertJsonPath('results.1.status', 'applied');

        $first = GameHistory::query()->where('user_id', $user->id)->orderBy('played_at')->first();
        $this->assertSame('2026-12-01 10:00:00', $first->played_at?->format('Y-m-d H:i:s'));
    }

    public function test_hint_used_event_marks_game_score(): void
    {
        $user = User::factory()->guest()->create();
        Sanctum::actingAs($user);
        $game = $this->makeGame();

        $response = $this->postJson('/api/sync/events', [
            'events' => [[
                'client_event_id' => 'evt-hint-0001',
                'type' => 'hint_used',
                'occurred_at' => '2026-12-01T10:00:00Z',
                'payload' => ['game_route' => $game->routePath],
            ]],
        ]);

        $response->assertOk()->assertJsonPath('results.0.status', 'applied');

        $this->assertDatabaseHas('game_scores', [
            'user_id' => $user->id,
            'game_id' => $game->id,
            'hint_used' => true,
        ]);
    }

    public function test_onboarding_completed_event_runs_onboarding(): void
    {
        $user = User::factory()->guest()->create(['onboarded' => false]);
        Sanctum::actingAs($user);

        $skill = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'is_scored' => true,
            'max_score' => 3,
        ]);

        $question = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'How does your child communicate?',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 1,
            'profile_key' => 'communication',
        ]);

        $choice = $question->choices()->create(['label' => 'Words', 'value' => '2', 'order' => 0]);
        $choice->choiceScores()->create(['skill_id' => $skill->id, 'score' => 2]);

        $response = $this->postJson('/api/sync/events', [
            'events' => [[
                'client_event_id' => 'evt-onboard-01',
                'type' => 'onboarding_completed',
                'occurred_at' => '2026-12-01T10:00:00Z',
                'payload' => [
                    'answers' => [
                        ['question_id' => $question->id, 'choice_id' => $choice->id],
                    ],
                ],
            ]],
        ]);

        $response->assertOk()->assertJsonPath('results.0.status', 'applied');

        $this->assertTrue((bool) $user->refresh()->onboarded);
        $this->assertDatabaseHas('onboarding_answers', [
            'user_id' => $user->id,
            'question_id' => $question->id,
            'choice_id' => $choice->id,
        ]);
        $this->assertDatabaseHas('synced_events', [
            'user_id' => $user->id,
            'client_event_id' => 'evt-onboard-01',
            'type' => 'onboarding_completed',
        ]);
        // Exactly one ledger row — no double-write from applier + action.
        $this->assertSame(1, SyncedEvent::query()
            ->where('user_id', $user->id)
            ->where('type', 'onboarding_completed')
            ->count());
    }

    public function test_envelope_validation_rejects_malformed_events(): void
    {
        Sanctum::actingAs(User::factory()->guest()->create());

        $this->postJson('/api/sync/events', [
            'events' => [[
                'type' => 'game_result',
                'occurred_at' => '2026-12-01T10:00:00Z',
                'payload' => [],
            ]],
        ])->assertUnprocessable();

        $this->postJson('/api/sync/events', [
            'events' => [[
                'client_event_id' => 'evt-x',
                'type' => 'not_a_real_type',
                'occurred_at' => '2026-12-01T10:00:00Z',
                'payload' => [],
            ]],
        ])->assertUnprocessable();
    }

    public function test_server_originated_completion_writes_ledger_with_generated_id(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        Sanctum::actingAs($user);
        $game = $this->makeGame();

        $this->postJson('/api/games/'.$game->routePath.'/result', [
            'score' => 70,
            'duration' => 90,
        ])->assertOk();

        $event = SyncedEvent::query()->where('user_id', $user->id)->where('type', 'game_result')->first();

        $this->assertNotNull($event);
        $this->assertStringStartsWith('server-game-history-', $event->client_event_id);
        $this->assertSame(70, $event->payload['score']);
        $this->assertSame($game->routePath, $event->payload['game_route']);
    }

    public function test_applies_shading_result_event_with_attempt_metrics(): void
    {
        $user = User::factory()->guest()->create();
        Sanctum::actingAs($user);
        $game = Game::factory()->shading()->create(['status' => GameStatus::Active]);
        $version = GameVersion::factory()->forGame($game)->published()->create([
            'difficulty_level' => 2,
        ]);

        $response = $this->postJson('/api/sync/events', [
            'events' => [[
                'client_event_id' => 'evt-shading-01',
                'type' => 'shading_result',
                'occurred_at' => '2026-12-01T10:00:00Z',
                'payload' => [
                    'game_route' => $game->routePath,
                    'score' => 85,
                    'duration' => 95,
                    'hint_count' => 1,
                    'check_count' => 3,
                    'stars' => 2,
                    'overall_coverage' => 0.87,
                    'overall_color_accuracy' => 0.91,
                    'out_of_bounds_percentage' => 0.05,
                    'game_version_id' => $version->id,
                ],
            ]],
        ]);

        $response->assertOk()
            ->assertJsonPath('results.0.status', 'applied');

        // retries = check_count - 1 = 2 → multiplier floor(2/2) = 1;
        // adjusted = 85 - 1 x 5 (score_regression) = 80.
        $this->assertDatabaseHas('game_histories', [
            'user_id' => $user->id,
            'game_id' => $game->id,
            'session_score' => 80,
        ]);

        $attempt = GameAttempt::query()
            ->where('user_id', $user->id)
            ->where('game_id', $game->id)
            ->first();

        $this->assertNotNull($attempt);
        $this->assertSame('completed', $attempt->status->value ?? $attempt->status);
        $this->assertSame(3, (int) $attempt->check_count);
        $this->assertSame(1, (int) $attempt->hint_count);
        $this->assertEquals(0.87, (float) $attempt->overall_coverage);
        $this->assertEquals(0.91, (float) $attempt->overall_color_accuracy);
        $this->assertNotNull($attempt->game_history_id);

        // The ledger row is typed shading_result so replicas can rebuild metrics.
        $this->assertDatabaseHas('synced_events', [
            'user_id' => $user->id,
            'client_event_id' => 'evt-shading-01',
            'type' => 'shading_result',
        ]);

        $event = SyncedEvent::query()->where('client_event_id', 'evt-shading-01')->first();
        $this->assertSame(3, $event->payload['check_count']);
        $this->assertEquals(0.87, $event->payload['overall_coverage']);
    }

    public function test_shading_result_retry_count_derives_from_check_count(): void
    {
        $user = User::factory()->guest()->create();
        Sanctum::actingAs($user);
        $game = Game::factory()->shading()->create(['status' => GameStatus::Active]);
        GameVersion::factory()->forGame($game)->published()->create();

        $this->postJson('/api/sync/events', [
            'events' => [[
                'client_event_id' => 'evt-shading-02',
                'type' => 'shading_result',
                'occurred_at' => '2026-12-01T10:00:00Z',
                'payload' => [
                    'game_route' => $game->routePath,
                    'score' => 70,
                    'duration' => 60,
                    'hint_count' => 0,
                    'check_count' => 4,
                    'overall_coverage' => 0.8,
                    'overall_color_accuracy' => 0.8,
                    'out_of_bounds_percentage' => 0.1,
                ],
            ]],
        ])->assertOk();

        // retries = max(0, check_count - 1) = 3
        $this->assertDatabaseHas('game_histories', [
            'user_id' => $user->id,
            'game_id' => $game->id,
            'retry_count' => 3,
        ]);
    }

    public function test_shading_result_requires_metrics(): void
    {
        $user = User::factory()->guest()->create();
        Sanctum::actingAs($user);
        $game = Game::factory()->shading()->create(['status' => GameStatus::Active]);

        $response = $this->postJson('/api/sync/events', [
            'events' => [[
                'client_event_id' => 'evt-shading-03',
                'type' => 'shading_result',
                'occurred_at' => '2026-12-01T10:00:00Z',
                'payload' => [
                    'game_route' => $game->routePath,
                    'score' => 70,
                    'duration' => 60,
                ],
            ]],
        ]);

        $response->assertOk()
            ->assertJsonPath('results.0.status', 'error');
    }

    public function test_live_shading_completion_ledger_row_is_typed_shading_result(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        Sanctum::actingAs($user);
        $game = Game::factory()->shading()->create(['status' => GameStatus::Active]);
        $version = GameVersion::factory()->forGame($game)->published()->create([
            'definition_json' => [
                'regions' => [
                    ['key' => 'sun', 'maskColor' => '#ff0000'],
                ],
            ],
        ]);
        GameRegion::factory()->create([
            'game_version_id' => $version->id,
            'key' => 'sun',
        ]);

        $start = $this->postJson('/api/games/'.$game->routePath.'/shading-attempts');
        $start->assertOk();
        $attemptId = $start->json('attempt.id') ?? $start->json('attempt_id');

        $this->postJson('/api/games/'.$game->routePath.'/shading-attempts/'.$attemptId.'/checks', [
            'idempotency_key' => 'check-live-1',
            'duration_ms' => 30000,
            'hint_count' => 0,
            'undo_count' => 0,
            'redo_count' => 0,
            'check_sequence' => 1,
            'passed' => true,
            'score' => 90,
            'stars' => 3,
            'overall_coverage' => 0.95,
            'overall_color_accuracy' => 0.9,
            'out_of_bounds_percentage' => 0.02,
            'regions' => [[
                'region_key' => 'sun',
                'coverage' => 0.95,
                'color_accuracy' => 0.9,
                'passed' => true,
            ]],
        ]);

        $event = SyncedEvent::query()
            ->where('user_id', $user->id)
            ->where('type', 'shading_result')
            ->first();

        $this->assertNotNull($event, 'Live shading completion should write a shading_result ledger row.');
        $this->assertSame(90, $event->payload['score']);
        $this->assertSame(1, $event->payload['check_count']);
        $this->assertEquals(0.95, $event->payload['overall_coverage']);
    }

    public function test_controls_updated_event_upserts_parental_controls_with_event_timestamp(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/sync/events', [
            'events' => [[
                'client_event_id' => 'controls-evt-1',
                'type' => 'controls_updated',
                'occurred_at' => '2025-06-01T10:00:00Z',
                'payload' => [
                    'schedule_enabled' => true,
                    'schedule_windows' => [['start' => '16:00', 'end' => '19:00']],
                    'daily_limit_enabled' => true,
                    'daily_limit_minutes' => 45,
                    'timezone' => 'Africa/Addis_Ababa',
                ],
            ]],
        ]);

        $response->assertOk()
            ->assertJsonPath('results.0.status', 'applied');

        $controls = $user->parentalControl()->first();
        $this->assertNotNull($controls);
        $this->assertTrue((bool) $controls->schedule_enabled);
        $this->assertTrue((bool) $controls->daily_limit_enabled);
        $this->assertSame(45, $controls->daily_limit_minutes);
        // updated_at carries the EVENT time, not ingest time — the conflict
        // rule compares content timestamps.
        $this->assertSame('2025-06-01 10:00:00', $controls->updated_at->format('Y-m-d H:i:s'));
    }

    public function test_controls_updated_is_idempotent_on_replay(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        Sanctum::actingAs($user);

        $event = [
            'client_event_id' => 'controls-evt-dupe',
            'type' => 'controls_updated',
            'occurred_at' => '2025-06-01T10:00:00Z',
            'payload' => [
                'schedule_enabled' => false,
                'schedule_windows' => [],
                'daily_limit_enabled' => false,
                'timezone' => 'Africa/Addis_Ababa',
            ],
        ];

        $this->postJson('/api/sync/events', ['events' => [$event]])->assertOk();
        $second = $this->postJson('/api/sync/events', ['events' => [$event]]);

        $second->assertOk()
            ->assertJsonPath('results.0.status', 'duplicate');
    }
}
