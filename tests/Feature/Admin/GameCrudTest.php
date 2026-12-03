<?php

namespace Tests\Feature\Admin;

use App\Enums\GameEngine;
use App\Enums\GameLevel;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GameCrudTest extends TestCase
{
    use RefreshDatabase;

    private function skill(array $overrides = []): Skill
    {
        return Skill::query()->create(array_merge([
            'name' => 'Communication',
            'slug' => 'communication',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ], $overrides));
    }

    private function admin(): User
    {
        return User::factory()->create(['is_admin' => true]);
    }

    /**
     * @return array<string, mixed>
     */
    private function matchingConfig(string $skillSlug): array
    {
        return [
            'instruction' => 'Drag the matching item',
            'skill' => $skillSlug,
            'rounds' => [
                [
                    'center' => [
                        'label' => 'Apple',
                        'type' => 'image',
                        'asset' => 'games/matching/apple.png',
                    ],
                    'choices' => [
                        [
                            'key' => 'apple',
                            'label' => 'Apple',
                            'type' => 'image',
                            'asset' => 'games/matching/apple.png',
                        ],
                        [
                            'key' => 'banana',
                            'label' => 'Banana',
                            'type' => 'color',
                            'color' => '#facc15',
                        ],
                    ],
                    'correct_key' => 'apple',
                    'voice' => [
                        'en' => 'games/voice/round-en.mp3',
                        'am' => 'games/voice/round-am.mp3',
                    ],
                ],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function basePayload(Skill $skill): array
    {
        return [
            'name' => 'Emotion Match',
            'description' => 'Match facial expressions with emotions.',
            'routePath' => 'emotion-match',
            'engine' => 'matching',
            'available_on_web' => true,
            'available_on_mobile' => true,
            'imagePath' => 'games/thumbnails/emotion-match.jpg',
            'category' => 'Social Skills',
            'status' => GameStatus::Active->value,
            'level' => GameLevel::Two->value,
            'min_age' => 4,
            'max_age' => 10,
            'matching_config' => $this->matchingConfig($skill->slug),
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '1-3'],
            ],
            'skill_awards' => [
                ['skill_id' => $skill->id, 'award' => 1],
            ],
            'skill_regressions' => [],
            'hints' => ['Look at the eyes first.'],
            'learning_objectives' => ['Emotion Recognition', 'Social Understanding'],
            'sensory_characteristics' => [
                ['key' => 'sound_intensity', 'value' => 'low'],
            ],
            'gameplay' => [
                ['key' => 'number_of_rounds', 'value' => '10'],
            ],
            'score_regression' => 1,
        ];
    }

    public function test_admin_can_create_game_with_custom_metadata(): void
    {
        $skill = $this->skill();

        $response = $this->actingAs($this->admin())
            ->post('/admin/games', $this->basePayload($skill));

        $game = Game::query()->where('routePath', 'emotion-match')->first();

        $this->assertNotNull($game);
        $response->assertRedirect("/admin/games/{$game->routePath}/edit");
        $this->assertSame('Emotion Match', $game->name);
        $this->assertSame(GameStatus::Active, $game->status);
        $this->assertSame(GameLevel::Two, $game->level);
        $this->assertSame(4, $game->min_age);
        $this->assertSame(10, $game->max_age);
        $this->assertSame($skill->id, $game->target_skills[0]['skill_id']);
        $this->assertSame('1-3', $game->target_skills[0]['score_range']);
        $this->assertSame('low', $game->sensory_characteristics[0]['value']);
        $this->assertSame(['Emotion Recognition', 'Social Understanding'], $game->learning_objectives);
        $this->assertSame(['Look at the eyes first.'], $game->hints);
    }

    public function test_matching_config_is_normalized_on_create(): void
    {
        $skill = $this->skill();

        $this->actingAs($this->admin())
            ->post('/admin/games', $this->basePayload($skill));

        $game = Game::query()->where('routePath', 'emotion-match')->first();

        $round = $game->matching_config['rounds'][0];
        $this->assertSame('games/matching/apple.png', $round['center']['asset']);
        $this->assertSame('apple', $round['correct_key']);
        $this->assertSame('games/voice/round-en.mp3', $round['voice']['en']);
        $this->assertSame('games/voice/round-am.mp3', $round['voice']['am']);
        // Inactive engine configs are nulled.
        $this->assertNull($game->emotions_config);
        $this->assertNull($game->story_config);
        $this->assertNull($game->speech_config);
    }

    public function test_admin_can_edit_game_and_update_repeater_rows(): void
    {
        $skill = $this->skill(['slug' => 'matching', 'name' => 'Matching']);
        $game = Game::query()->create([
            'name' => 'Find The Feeling',
            'routePath' => 'emotions',
            'engine' => 'matching',
            'status' => GameStatus::Active,
            'level' => GameLevel::One,
            'matching_config' => $this->matchingConfig($skill->slug),
            'sensory_characteristics' => [
                ['key' => 'sound_intensity', 'value' => 'low'],
            ],
        ]);

        $payload = $this->basePayload($skill);
        $payload['name'] = 'Find The Feeling';
        $payload['routePath'] = 'emotions';
        $payload['sensory_characteristics'] = [
            ['key' => 'sound_intensity', 'value' => 'low'],
            ['key' => 'visual_stimulation', 'value' => 'moderate'],
            ['key' => 'custom_sensory_note', 'value' => 'dimmed background'],
        ];

        $this->actingAs($this->admin())
            ->put("/admin/games/{$game->routePath}", $payload)
            ->assertRedirect("/admin/games/{$game->routePath}/edit");

        $game->refresh();
        $this->assertSame('moderate', $game->sensory_characteristics[1]['value']);
        $this->assertSame('dimmed background', $game->sensory_characteristics[2]['value']);
    }

    public function test_target_skill_scores_must_be_numeric_ranges(): void
    {
        $skill = $this->skill();

        $payload = $this->basePayload($skill);
        $payload['target_skills'] = [
            ['skill_id' => $skill->id, 'score_range' => 'not-a-range'],
        ];

        $this->actingAs($this->admin())
            ->post('/admin/games', $payload)
            ->assertSessionHasErrors(['target_skills']);
    }

    public function test_route_path_is_required_and_unique(): void
    {
        $skill = $this->skill();
        Game::query()->create([
            'name' => 'Existing',
            'routePath' => 'emotion-match',
            'engine' => 'matching',
            'status' => GameStatus::Active,
            'level' => GameLevel::One,
        ]);

        $payload = $this->basePayload($skill);

        $this->actingAs($this->admin())
            ->post('/admin/games', $payload)
            ->assertSessionHasErrors(['routePath']);

        $payload['routePath'] = '';
        $this->actingAs($this->admin())
            ->post('/admin/games', $payload)
            ->assertSessionHasErrors(['routePath']);
    }

    public function test_at_least_one_platform_is_required(): void
    {
        $skill = $this->skill();

        $payload = $this->basePayload($skill);
        $payload['available_on_web'] = false;
        $payload['available_on_mobile'] = false;

        $this->actingAs($this->admin())
            ->post('/admin/games', $payload)
            ->assertSessionHasErrors(['available_on_web']);
    }

    public function test_correct_key_must_be_one_of_round_choices(): void
    {
        $skill = $this->skill();

        $payload = $this->basePayload($skill);
        $payload['matching_config']['rounds'][0]['correct_key'] = 'nonexistent';

        $this->actingAs($this->admin())
            ->post('/admin/games', $payload)
            ->assertSessionHasErrors(['matching_config.rounds.0.correct_key']);
    }

    public function test_duplicate_choice_keys_within_round_are_rejected(): void
    {
        $skill = $this->skill();

        $payload = $this->basePayload($skill);
        $payload['matching_config']['rounds'][0]['choices'][1]['key'] = 'apple';
        $payload['matching_config']['rounds'][0]['correct_key'] = 'apple';

        $this->actingAs($this->admin())
            ->post('/admin/games', $payload)
            ->assertSessionHasErrors(['matching_config.rounds.0.choices.1.key']);
    }

    public function test_admin_can_create_emotions_engine_game(): void
    {
        $skill = $this->skill();

        $payload = $this->basePayload($skill);
        $payload['engine'] = 'emotions';
        unset($payload['matching_config']);
        $payload['emotions_config'] = [
            'instruction' => 'Tap the correct face',
            'skill' => $skill->slug,
            'rounds' => [
                [
                    'instruction' => 'Tap the happy face',
                    'choices' => [
                        [
                            'key' => 'happy',
                            'label' => 'Happy',
                            'media_type' => 'image',
                            'asset' => 'games/emotions/happy.png',
                        ],
                        [
                            'key' => 'sad',
                            'label' => 'Sad',
                            'media_type' => 'video',
                            'asset' => 'games/emotions/sad.mp4',
                        ],
                    ],
                    'correct_key' => 'happy',
                    'voice' => ['en' => 'games/voice/en.mp3', 'am' => null],
                ],
            ],
        ];

        $this->actingAs($this->admin())
            ->post('/admin/games', $payload)
            ->assertSessionHasNoErrors();

        $game = Game::query()->where('routePath', 'emotion-match')->first();
        $this->assertSame(GameEngine::Emotions, $game->engine);
        $round = $game->emotions_config['rounds'][0];
        $this->assertSame('Tap the happy face', $round['instruction']);
        $this->assertSame('video', $round['choices'][1]['media_type']);
        $this->assertNull($game->matching_config);
    }

    public function test_admin_can_create_story_engine_game(): void
    {
        $skill = $this->skill();

        $payload = $this->basePayload($skill);
        $payload['engine'] = 'story';
        unset($payload['matching_config']);
        $payload['story_config'] = [
            'pages' => [
                [
                    'illustration' => 'games/story/page-1.png',
                    'text' => ['en' => 'Once upon a time', 'am' => ''],
                    'voice' => ['en' => 'games/voice/p1-en.mp3', 'am' => null],
                ],
            ],
        ];

        $this->actingAs($this->admin())
            ->post('/admin/games', $payload)
            ->assertSessionHasNoErrors();

        $game = Game::query()->where('routePath', 'emotion-match')->first();
        $this->assertSame(GameEngine::Story, $game->engine);
        $this->assertSame('Once upon a time', $game->story_config['pages'][0]['text']['en']);
    }

    public function test_admin_can_create_speech_engine_game_and_web_is_forced_off(): void
    {
        $skill = $this->skill();

        $payload = $this->basePayload($skill);
        $payload['engine'] = 'speech';
        unset($payload['matching_config']);
        $payload['speech_config'] = [
            'instruction' => 'Listen, then say the word',
            'skill' => $skill->slug,
            'rounds' => [
                [
                    'label' => 'Ball',
                    'intended_text' => 'ball',
                    'language' => 'eng',
                    'image' => null,
                    'voice' => ['en' => 'games/voice/en.mp3', 'am' => 'games/voice/am.mp3'],
                ],
            ],
        ];

        $this->actingAs($this->admin())
            ->post('/admin/games', $payload)
            ->assertSessionHasNoErrors();

        $game = Game::query()->where('routePath', 'emotion-match')->first();
        $this->assertSame(GameEngine::Speech, $game->engine);
        // Speech games are forced off web by the normalizer.
        $this->assertFalse($game->available_on_web);
        $this->assertTrue($game->available_on_mobile);
    }

    public function test_inactive_engine_config_does_not_block_validation(): void
    {
        $skill = $this->skill();

        // Stale half-filled matching config submitted alongside a valid
        // emotions config must not produce matching validation errors.
        $payload = $this->basePayload($skill);
        $payload['engine'] = 'emotions';
        $payload['matching_config']['rounds'] = [];
        $payload['emotions_config'] = [
            'instruction' => 'Tap the correct face',
            'skill' => $skill->slug,
            'rounds' => [
                [
                    'instruction' => 'Tap the happy face',
                    'choices' => [
                        ['key' => 'happy', 'label' => 'Happy', 'media_type' => 'image', 'asset' => 'games/emotions/happy.png'],
                        ['key' => 'sad', 'label' => 'Sad', 'media_type' => 'image', 'asset' => 'games/emotions/sad.png'],
                    ],
                    'correct_key' => 'happy',
                    'voice' => ['en' => null, 'am' => null],
                ],
            ],
        ];

        $this->actingAs($this->admin())
            ->post('/admin/games', $payload)
            ->assertSessionHasNoErrors();

        $game = Game::query()->where('routePath', 'emotion-match')->first();
        $this->assertNull($game->matching_config);
    }

    public function test_shading_game_redirects_to_builder_after_create(): void
    {
        $skill = $this->skill();

        $payload = $this->basePayload($skill);
        $payload['engine'] = 'shading';
        unset($payload['matching_config']);

        $response = $this->actingAs($this->admin())
            ->post('/admin/games', $payload);

        $game = Game::query()->where('routePath', 'emotion-match')->first();
        $response->assertRedirect("/game-builder/shading/{$game->routePath}");
    }

    public function test_tracing_game_redirects_to_builder_after_create(): void
    {
        $skill = $this->skill();

        $payload = $this->basePayload($skill);
        $payload['engine'] = 'tracing';
        unset($payload['matching_config']);

        $response = $this->actingAs($this->admin())
            ->post('/admin/games', $payload);

        $game = Game::query()->where('routePath', 'emotion-match')->first();
        $response->assertRedirect("/game-builder/tracing/{$game->routePath}");
    }

    public function test_admin_can_filter_games_by_engine(): void
    {
        Game::query()->create([
            'name' => 'Matching Game',
            'routePath' => 'matching-game',
            'engine' => 'matching',
            'status' => GameStatus::Active,
            'level' => GameLevel::One,
        ]);
        Game::query()->create([
            'name' => 'Speech Game',
            'routePath' => 'speech-game',
            'engine' => 'speech',
            'status' => GameStatus::Active,
            'level' => GameLevel::One,
        ]);

        $response = $this->actingAs($this->admin())
            ->get('/admin/games?engine=speech');

        $response->assertOk();
        $games = $response->original->getData()['page']['props']['games']['data'];
        $this->assertCount(1, $games);
        $this->assertSame('Speech Game', $games[0]['name']);
    }

    public function test_admin_can_bulk_activate_and_deactivate_games(): void
    {
        $first = Game::query()->create([
            'name' => 'First',
            'routePath' => 'first-game',
            'engine' => 'matching',
            'status' => GameStatus::Inactive,
            'level' => GameLevel::One,
        ]);
        $second = Game::query()->create([
            'name' => 'Second',
            'routePath' => 'second-game',
            'engine' => 'matching',
            'status' => GameStatus::Active,
            'level' => GameLevel::One,
        ]);

        $this->actingAs($this->admin())
            ->post('/admin/games/bulk', [
                'action' => 'activate',
                'ids' => [$first->id, $second->id],
            ])
            ->assertRedirect('/admin/games');

        $this->assertSame(GameStatus::Active, $first->refresh()->status);

        $this->actingAs($this->admin())
            ->post('/admin/games/bulk', [
                'action' => 'deactivate',
                'ids' => [$first->id],
            ]);

        $this->assertSame(GameStatus::Inactive, $first->refresh()->status);
        $this->assertSame(GameStatus::Active, $second->refresh()->status);
    }

    public function test_admin_can_bulk_delete_games(): void
    {
        $game = Game::query()->create([
            'name' => 'Doomed',
            'routePath' => 'doomed-game',
            'engine' => 'matching',
            'status' => GameStatus::Active,
            'level' => GameLevel::One,
        ]);

        $this->actingAs($this->admin())
            ->post('/admin/games/bulk', [
                'action' => 'delete',
                'ids' => [$game->id],
            ]);

        $this->assertDatabaseMissing('games', ['id' => $game->id]);
    }

    public function test_admin_can_delete_game(): void
    {
        $game = Game::query()->create([
            'name' => 'Doomed',
            'routePath' => 'doomed-game',
            'engine' => 'matching',
            'status' => GameStatus::Active,
            'level' => GameLevel::One,
        ]);

        $this->actingAs($this->admin())
            ->delete("/admin/games/{$game->routePath}")
            ->assertRedirect('/admin/games');

        $this->assertDatabaseMissing('games', ['id' => $game->id]);
    }

    public function test_admin_can_filter_games_by_status(): void
    {
        Game::query()->create([
            'name' => 'Active Game',
            'routePath' => 'active-game',
            'engine' => 'matching',
            'status' => GameStatus::Active,
            'level' => GameLevel::One,
        ]);
        Game::query()->create([
            'name' => 'Inactive Game',
            'routePath' => 'inactive-game',
            'engine' => 'matching',
            'status' => GameStatus::Inactive,
            'level' => GameLevel::One,
        ]);

        $response = $this->actingAs($this->admin())
            ->get('/admin/games?status=inactive');

        $response->assertOk();
        $games = $response->original->getData()['page']['props']['games']['data'];
        $this->assertCount(1, $games);
        $this->assertSame('Inactive Game', $games[0]['name']);
    }

    public function test_admin_can_filter_games_by_level(): void
    {
        Game::query()->create([
            'name' => 'Easy Game',
            'routePath' => 'easy-game',
            'engine' => 'matching',
            'status' => GameStatus::Active,
            'level' => GameLevel::One,
        ]);
        Game::query()->create([
            'name' => 'Hard Game',
            'routePath' => 'hard-game',
            'engine' => 'matching',
            'status' => GameStatus::Active,
            'level' => GameLevel::Three,
        ]);

        $response = $this->actingAs($this->admin())
            ->get('/admin/games?level=3');

        $response->assertOk();
        $games = $response->original->getData()['page']['props']['games']['data'];
        $this->assertCount(1, $games);
        $this->assertSame('Hard Game', $games[0]['name']);
    }

    public function test_admin_can_choose_page_size(): void
    {
        foreach (range(1, 12) as $index) {
            Game::query()->create([
                'name' => "Game {$index}",
                'routePath' => "game-{$index}",
                'engine' => 'matching',
                'status' => GameStatus::Active,
                'level' => GameLevel::One,
            ]);
        }

        $response = $this->actingAs($this->admin())
            ->get('/admin/games?per_page=10');

        $response->assertOk();
        $games = $response->original->getData()['page']['props']['games'];
        $this->assertCount(10, $games['data']);
        $this->assertSame(10, $games['per_page']);

        $response = $this->actingAs($this->admin())
            ->get('/admin/games?per_page=999');

        $games = $response->original->getData()['page']['props']['games'];
        $this->assertSame(25, $games['per_page']);
    }

    public function test_games_index_includes_catalog_stats(): void
    {
        Game::query()->create([
            'name' => 'Active Matching',
            'routePath' => 'active-matching',
            'engine' => 'matching',
            'status' => GameStatus::Active,
            'level' => GameLevel::One,
        ]);
        Game::query()->create([
            'name' => 'Inactive Tracing',
            'routePath' => 'inactive-tracing',
            'engine' => 'tracing',
            'status' => GameStatus::Inactive,
            'level' => GameLevel::Two,
        ]);

        $response = $this->actingAs($this->admin())
            ->get('/admin/games');

        $response->assertOk();
        $stats = $response->original->getData()['page']['props']['stats'];
        $this->assertSame(2, $stats['total']);
        $this->assertSame(1, $stats['active']);
        $this->assertSame(1, $stats['inactive']);
        $this->assertSame(0, $stats['draft']);
        $this->assertSame(1, $stats['by_engine']['matching']);
        $this->assertSame(1, $stats['by_engine']['tracing']);
    }

    public function test_admin_can_duplicate_game(): void
    {
        $game = Game::query()->create([
            'name' => 'Original',
            'routePath' => 'original-game',
            'engine' => 'matching',
            'status' => GameStatus::Active,
            'level' => GameLevel::One,
        ]);

        $this->actingAs($this->admin())
            ->post("/admin/games/{$game->routePath}/duplicate")
            ->assertRedirect('/admin/games/original-game-copy/edit');

        $copy = Game::query()->where('routePath', 'original-game-copy')->first();
        $this->assertNotNull($copy);
        $this->assertSame('Original (copy)', $copy->name);
        $this->assertSame(GameStatus::Draft, $copy->status);
        $this->assertSame(GameEngine::Matching, $copy->engine);
    }

    public function test_duplicate_game_generates_unique_route_path(): void
    {
        $game = Game::query()->create([
            'name' => 'Original',
            'routePath' => 'original-game',
            'engine' => 'matching',
            'status' => GameStatus::Active,
            'level' => GameLevel::One,
        ]);
        Game::query()->create([
            'name' => 'Original (copy)',
            'routePath' => 'original-game-copy',
            'engine' => 'matching',
            'status' => GameStatus::Draft,
            'level' => GameLevel::One,
        ]);

        $this->actingAs($this->admin())
            ->post("/admin/games/{$game->routePath}/duplicate");

        $copy = Game::query()->where('routePath', 'original-game-copy-2')->first();
        $this->assertNotNull($copy);
        $this->assertSame('Original (copy 2)', $copy->name);
    }

    public function test_bulk_action_preserves_index_filters_in_redirect(): void
    {
        $game = Game::query()->create([
            'name' => 'Filtered',
            'routePath' => 'filtered-game',
            'engine' => 'matching',
            'status' => GameStatus::Inactive,
            'level' => GameLevel::One,
        ]);

        $this->actingAs($this->admin())
            ->withHeaders(['referer' => 'http://localhost/admin/games?status=inactive&page=2'])
            ->post('/admin/games/bulk', [
                'action' => 'activate',
                'ids' => [$game->id],
            ])
            ->assertRedirect(route('admin.games.index').'?status=inactive&page=2');
    }

    public function test_voice_config_is_preserved_when_untouched_on_update(): void
    {
        $skill = $this->skill(['slug' => 'matching', 'name' => 'Matching']);
        $config = $this->matchingConfig($skill->slug);
        $game = Game::query()->create([
            'name' => 'Voice Game',
            'routePath' => 'voice-game',
            'engine' => 'matching',
            'status' => GameStatus::Active,
            'level' => GameLevel::One,
            'matching_config' => $config,
        ]);

        $payload = $this->basePayload($skill);
        $payload['name'] = 'Voice Game';
        $payload['routePath'] = 'voice-game';

        $this->actingAs($this->admin())
            ->put("/admin/games/{$game->routePath}", $payload)
            ->assertSessionHasNoErrors();

        $round = $game->refresh()->matching_config['rounds'][0];
        $this->assertSame('games/voice/round-en.mp3', $round['voice']['en']);
        $this->assertSame('games/voice/round-am.mp3', $round['voice']['am']);
    }
}
