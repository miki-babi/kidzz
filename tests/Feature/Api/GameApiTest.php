<?php

namespace Tests\Feature\Api;

use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class GameApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_games_index_returns_playable_games_payload()
    {
        $user = User::factory()->create(['onboarded' => true]);

        $game = Game::factory()->matching()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors',
            'status' => GameStatus::Active,
            'matching_config' => [
                ['pair_id' => 1, 'left' => ['label' => 'A'], 'right' => ['label' => 'a']],
            ],
        ]);

        Game::factory()->draft()->create([
            'routePath' => 'draft-game',
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/games')
            ->assertOk()
            ->assertJsonPath('has_active_account', false)
            ->assertJsonCount(1, 'games')
            ->assertJsonPath('games.0.id', $game->id)
            ->assertJsonPath('games.0.routePath', 'match-colors')
            ->assertJsonPath('games.0.engine', 'matching')
            ->assertJsonPath('games.0.status', 'active')
            ->assertJsonPath('games.0.level', '1')
            ->assertJsonStructure(['games' => [
                ['id', 'name', 'routePath', 'engine', 'status', 'level',
                    'min_age', 'max_age', 'target_skills', 'matching_config'],
            ]]);
    }

    public function test_game_show_returns_engine_play_payload_by_route_path()
    {
        $user = User::factory()->create(['onboarded' => true]);

        $game = Game::factory()->emotions()->create([
            'routePath' => 'find-the-feeling',
            'status' => GameStatus::Active,
            'emotions_config' => [
                'rounds' => [
                    [
                        'instruction' => 'Tap the happy face',
                        'choices' => [
                            ['key' => 'happy', 'label' => 'Happy'],
                            ['key' => 'sad', 'label' => 'Sad'],
                        ],
                        'correct_key' => 'happy',
                    ],
                ],
            ],
        ]);

        Sanctum::actingAs($user);

        $this->getJson("/api/games/{$game->routePath}")
            ->assertOk()
            ->assertJsonPath('id', $game->id)
            ->assertJsonPath('engine', 'emotions')
            ->assertJsonStructure(['matching_config', 'emotions_config', 'gameplay', 'shading', 'voice', 'sdui_config'])
            ->assertJsonPath('sdui_config', null)
            ->assertJsonPath('emotions_config.instruction', 'Tap the correct face')
            ->assertJsonPath('emotions_config.skill', 'social')
            ->assertJsonPath('emotions_config.rounds.0.instruction', 'Tap the happy face')
            ->assertJsonPath('emotions_config.rounds.0.choices.0', [
                'key' => 'happy',
                'label' => 'Happy',
                'asset_url' => null,
                'media_type' => 'image',
            ])
            ->assertJsonPath('emotions_config.rounds.0.correct_key', 'happy');
    }

    public function test_matching_show_returns_web_rounds_shape()
    {
        $user = User::factory()->create(['onboarded' => true]);

        $game = Game::factory()->matching()->create([
            'routePath' => 'match-colors',
            'status' => GameStatus::Active,
            'matching_config' => [
                'rounds' => [
                    [
                        'center' => ['label' => 'Red', 'type' => 'color', 'color' => '#ef4444'],
                        'choices' => [
                            ['key' => 'red', 'label' => 'Red', 'type' => 'color', 'color' => '#ef4444'],
                            ['key' => 'blue', 'label' => 'Blue', 'type' => 'color', 'color' => '#3b82f6'],
                        ],
                        'correct_key' => 'red',
                    ],
                ],
            ],
        ]);

        Sanctum::actingAs($user);

        $this->getJson("/api/games/{$game->routePath}")
            ->assertOk()
            ->assertJsonPath('engine', 'matching')
            ->assertJsonPath('sdui_config', null)
            ->assertJsonPath('matching_config.instruction', 'Drag the matching piece')
            ->assertJsonPath('matching_config.rounds.0.center', [
                'label' => 'Red',
                'type' => 'color',
                'color' => '#ef4444',
                'asset_url' => null,
            ])
            ->assertJsonPath('matching_config.rounds.0.choices.0.color', '#ef4444')
            ->assertJsonPath('matching_config.rounds.0.correct_key', 'red');
    }

    public function test_react_show_returns_themed_gameplay_items()
    {
        $user = User::factory()->create(['onboarded' => true]);

        $game = Game::factory()->create([
            'name' => 'Help The Plant',
            'routePath' => 'cause-effect',
            'status' => GameStatus::Active,
        ]);

        Sanctum::actingAs($user);

        $this->getJson("/api/games/{$game->routePath}")
            ->assertOk()
            ->assertJsonPath('engine', 'react')
            ->assertJsonPath('matching_config', null)
            ->assertJsonPath('emotions_config', null)
            ->assertJsonPath('sdui_config', null)
            ->assertJsonCount(2, 'gameplay.items')
            ->assertJsonPath('gameplay.items.0.question', 'The plant is sad. What does it need to grow?')
            ->assertJsonPath('gameplay.items.0.correct', 0);
    }

    public function test_game_results_returns_history_grouped_by_category()
    {
        $user = User::factory()->create(['onboarded' => true]);

        $game = Game::factory()->create([
            'name' => 'Trace Letters',
            'routePath' => 'trace-english',
            'category' => 'Communication Skill',
            'status' => GameStatus::Active,
        ]);

        Sanctum::actingAs($user);

        $this->postJson("/api/games/{$game->routePath}/result", [
            'score' => 80,
            'duration' => 30,
            'hint_count' => 2,
            'retry_count' => 1,
        ])->assertOk()
            ->assertJsonStructure(['message', 'next_game_route']);

        $this->getJson('/api/games/results')
            ->assertOk()
            ->assertJsonCount(1, 'results')
            ->assertJsonPath('results.0.category', 'Communication Skill')
            ->assertJsonPath('results.0.games.0.times_played', 1)
            ->assertJsonPath('results.0.games.0.best_score', 75);
    }

    public function test_game_result_requires_authentication()
    {
        $this->postJson('/api/games/match-colors/result', [
            'score' => 80,
            'duration' => 30,
        ])->assertStatus(401);
    }
}
