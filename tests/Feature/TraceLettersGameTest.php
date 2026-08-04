<?php

namespace Tests\Feature;

use App\Enums\GameEngine;
use App\Enums\GameStatus;
use App\Enums\GameVersionState;
use App\Models\Game;
use App\Models\GameVersion;
use App\Models\User;
use Database\Seeders\GameSeeder;
use Database\Seeders\SkillSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TraceLettersGameTest extends TestCase
{
    use RefreshDatabase;

    public function test_trace_english_game_page_renders_with_tracing_payload(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('tracing/a.webp', 'image');

        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Trace Letters',
            'routePath' => 'trace-english',
            'engine' => GameEngine::Tracing,
            'status' => GameStatus::Active,
            'category' => 'Communication Skill',
            'hints' => [
                'Follow the green dots in order along each stroke.',
            ],
        ]);

        GameVersion::query()->create([
            'game_id' => $game->id,
            'version' => 1,
            'state' => GameVersionState::Published,
            'revision' => 1,
            'settings' => ['hitRadius' => 12],
            'editor_state' => ['rounds' => [], 'settings' => ['hitRadius' => 12]],
            'definition_json' => [
                'version' => 1,
                'settings' => ['hitRadius' => 12],
                'rounds' => [
                    [
                        'id' => 'A',
                        'label' => 'A',
                        'artworkPath' => 'tracing/a.webp',
                        'width' => 512,
                        'height' => 512,
                        'viewBox' => [0, 0, 100, 100],
                        'strokes' => [
                            [
                                'id' => 'a1',
                                'width' => 14,
                                'waypoints' => [
                                    ['x' => 50, 'y' => 18],
                                    ['x' => 22, 'y' => 82],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
            'published_at' => now(),
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/show')
                ->where('game.routePath', 'trace-english')
                ->where('game.engine', 'tracing')
                ->where('game.name', 'Trace Letters')
                ->where('game.tracing.rounds.0.label', 'A')
                ->has('game.tracing.rounds.0.artworkUrl')
            );
    }

    public function test_trace_amharic_game_page_renders_with_tracing_payload(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('tracing/ha.webp', 'image');

        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::query()->create([
            'name' => 'Trace Fidel',
            'routePath' => 'trace-amharic',
            'engine' => GameEngine::Tracing,
            'status' => GameStatus::Active,
            'category' => 'Communication Skill',
            'hints' => [
                'Follow the green dots in order along each stroke.',
            ],
        ]);

        GameVersion::query()->create([
            'game_id' => $game->id,
            'version' => 1,
            'state' => GameVersionState::Published,
            'revision' => 1,
            'settings' => ['hitRadius' => 12],
            'editor_state' => ['rounds' => [], 'settings' => ['hitRadius' => 12]],
            'definition_json' => [
                'version' => 1,
                'settings' => ['hitRadius' => 12],
                'rounds' => [
                    [
                        'id' => 'ha',
                        'label' => 'ሀ',
                        'artworkPath' => 'tracing/ha.webp',
                        'width' => 512,
                        'height' => 512,
                        'viewBox' => [0, 0, 100, 100],
                        'strokes' => [
                            [
                                'id' => 'ha1',
                                'width' => 14,
                                'waypoints' => [
                                    ['x' => 28, 'y' => 12],
                                    ['x' => 72, 'y' => 12],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
            'published_at' => now(),
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('games/show')
                ->where('game.routePath', 'trace-amharic')
                ->where('game.engine', 'tracing')
                ->where('game.name', 'Trace Fidel')
                ->where('game.tracing.rounds.0.id', 'ha')
            );
    }

    public function test_tracing_game_without_published_version_returns_not_found(): void
    {
        $user = User::factory()->create(['onboarded' => true]);
        $game = Game::factory()->tracing()->create([
            'status' => GameStatus::Active,
        ]);

        $this->actingAs($user)
            ->get(route('games.show', $game))
            ->assertNotFound();
    }

    public function test_game_seeder_includes_trace_games_as_tracing_engine(): void
    {
        Storage::fake('public');

        $this->seed([
            SkillSeeder::class,
            GameSeeder::class,
        ]);

        $this->assertDatabaseHas('games', [
            'routePath' => 'trace-english',
            'name' => 'Trace Letters',
            'engine' => GameEngine::Tracing->value,
        ]);

        $this->assertDatabaseHas('games', [
            'routePath' => 'trace-amharic',
            'name' => 'Trace Fidel',
            'engine' => GameEngine::Tracing->value,
        ]);

        $english = Game::query()->where('routePath', 'trace-english')->firstOrFail();
        $this->assertTrue($english->publishedVersion()->exists());
    }
}
