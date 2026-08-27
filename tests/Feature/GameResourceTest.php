<?php

namespace Tests\Feature;

use App\Enums\GameEngine;
use App\Enums\GameLevel;
use App\Enums\GameStatus;
use App\Filament\Resources\Games\Pages\CreateGame;
use App\Filament\Resources\Games\Pages\EditGame;
use App\Filament\Resources\Games\Pages\ListGames;
use App\Models\Game;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;
use Tests\TestCase;

class GameResourceTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_game_with_custom_metadata(): void
    {
        Storage::fake('public');

        $thumbnailPath = UploadedFile::fake()
            ->image('emotion-match.jpg')
            ->store('games/thumbnails', 'public');

        $admin = User::factory()->create([
            'is_admin' => true,
        ]);

        $skill = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication',
            'category' => 'Communication',
            'is_active' => true,
        ]);

        $this->actingAs($admin);

        Livewire::test(CreateGame::class)
            ->fillForm([
                'name' => 'Emotion Match',
                'description' => 'Match facial expressions with emotions.',
                'routePath' => 'emotion-match',
                'imagePath' => [$thumbnailPath],
                'category' => 'Social Skills',
                'status' => GameStatus::Active->value,
                'level' => GameLevel::Two->value,
                'min_age' => 4,
                'max_age' => 10,
                'target_skills' => [
                    [
                        'skill_id' => $skill->id,
                        'score_range' => '60-80',
                    ],
                ],
                'skill_awards' => [
                    [
                        'skill_id' => $skill->id,
                        'award' => 10,
                    ],
                ],
                'sensory_characteristics' => [
                    ['key' => 'sound_intensity', 'value' => 'low'],
                    ['key' => 'haptic_feedback', 'value' => 'none'],
                ],
                'gameplay' => [
                    ['key' => 'number_of_rounds', 'value' => '10'],
                    ['key' => 'hint_available', 'value' => 'true'],
                ],
                'learning_objectives' => [
                    ['objective' => 'Emotion Recognition'],
                    ['objective' => 'Social Understanding'],
                ],
                'skill_regressions' => [],
                'hints' => [],
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $game = Game::query()->where('routePath', 'emotion-match')->first();

        $this->assertNotNull($game);
        $this->assertSame($thumbnailPath, $game->imagePath);
        $this->assertSame('Emotion Match', $game->name);
        $this->assertSame(GameStatus::Active, $game->status);
        $this->assertSame(GameLevel::Two, $game->level);
        $this->assertSame(4, $game->min_age);
        $this->assertSame(10, $game->max_age);
        $this->assertSame($skill->id, $game->target_skills[0]['skill_id']);
        $this->assertSame('60-80', $game->target_skills[0]['score_range']);
        $this->assertSame('none', $game->sensory_characteristics[1]['value']);
        $this->assertSame(['Emotion Recognition', 'Social Understanding'], $game->learning_objectives);
    }

    public function test_admin_can_edit_game_and_add_new_repeater_rows(): void
    {
        Storage::fake('public');

        $thumbnailPath = UploadedFile::fake()
            ->image('emotions.jpg')
            ->store('games/thumbnails', 'public');

        $admin = User::factory()->create([
            'is_admin' => true,
        ]);

        $game = Game::query()->create([
            'name' => 'Find The Feeling',
            'description' => 'Tap the matching emotion face.',
            'category' => 'Daily Routine',
            'routePath' => 'emotions',
            'imagePath' => $thumbnailPath,
            'status' => GameStatus::Active,
            'sensory_characteristics' => [
                ['key' => 'sound_intensity', 'value' => 'low'],
            ],
        ]);

        $this->actingAs($admin);

        Livewire::test(EditGame::class, ['record' => $game->getRouteKey()])
            ->fillForm([
                'sensory_characteristics' => [
                    ['key' => 'sound_intensity', 'value' => 'low'],
                    ['key' => 'visual_stimulation', 'value' => 'moderate'],
                    ['key' => 'custom_sensory_note', 'value' => 'dimmed background'],
                ],
            ])
            ->call('save')
            ->assertHasNoFormErrors();

        $game->refresh();

        $this->assertSame('moderate', $game->sensory_characteristics[1]['value']);
        $this->assertSame('dimmed background', $game->sensory_characteristics[2]['value']);
    }

    public function test_target_skill_scores_must_be_numeric_ranges(): void
    {
        $admin = User::factory()->create([
            'is_admin' => true,
        ]);

        $skill = Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention',
            'category' => 'Foundation',
            'is_active' => true,
        ]);

        $this->actingAs($admin);

        Livewire::test(CreateGame::class)
            ->fillForm([
                'name' => 'Invalid Scores',
                'routePath' => 'invalid-scores',
                'status' => GameStatus::Active->value,
                'target_skills' => [
                    [
                        'skill_id' => $skill->id,
                        'score_range' => '80',
                    ],
                ],
            ])
            ->call('create')
            ->assertHasFormErrors(['target_skills']);

        Livewire::test(CreateGame::class)
            ->fillForm([
                'name' => 'Invalid Range Order',
                'routePath' => 'invalid-range-order',
                'status' => GameStatus::Active->value,
                'target_skills' => [
                    [
                        'skill_id' => $skill->id,
                        'score_range' => '20-2',
                    ],
                ],
            ])
            ->call('create')
            ->assertHasFormErrors(['target_skills']);
    }

    public function test_route_path_is_required_and_unique(): void
    {
        $admin = User::factory()->create([
            'is_admin' => true,
        ]);

        Game::query()->create([
            'name' => 'Existing Game',
            'routePath' => 'existing-game',
            'status' => GameStatus::Active,
        ]);

        $this->actingAs($admin);

        Livewire::test(CreateGame::class)
            ->fillForm([
                'name' => 'Duplicate Route',
                'routePath' => 'existing-game',
                'status' => GameStatus::Active->value,
            ])
            ->call('create')
            ->assertHasFormErrors(['routePath' => 'unique']);

        Livewire::test(CreateGame::class)
            ->fillForm([
                'name' => 'Missing Route',
                'routePath' => null,
                'status' => GameStatus::Active->value,
            ])
            ->call('create')
            ->assertHasFormErrors(['routePath' => 'required']);
    }

    public function test_admin_can_create_matching_engine_game_with_color_and_image_items(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
        ]);

        $skill = Skill::query()->create([
            'name' => 'Matching',
            'slug' => 'matching',
            'category' => 'Foundation',
            'is_active' => true,
        ]);

        $assetPath = UploadedFile::fake()
            ->image('apple.png')
            ->store('games/matching', 'public');

        $this->actingAs($admin);

        Livewire::test(CreateGame::class)
            ->fillForm([
                'name' => 'Match Fruits',
                'routePath' => 'match-fruits',
                'engine' => GameEngine::Matching->value,
                'status' => GameStatus::Active->value,
                'level' => GameLevel::One->value,
                'matching_config' => [
                    'instruction' => 'Drag the matching fruit',
                    'skill' => $skill->slug,
                    'rounds' => [
                        [
                            'center' => [
                                'label' => 'Apple outline',
                                'type' => 'image',
                                'asset' => [$assetPath],
                            ],
                            'choices' => [
                                [
                                    'key' => 'apple',
                                    'label' => 'Apple',
                                    'type' => 'image',
                                    'asset' => [$assetPath],
                                ],
                                [
                                    'key' => 'red',
                                    'label' => 'Red',
                                    'type' => 'color',
                                    'color' => '#ef4444',
                                ],
                                [
                                    'key' => 'blue',
                                    'label' => 'Blue',
                                    'type' => 'color',
                                    'color' => '#3b82f6',
                                ],
                            ],
                            'correct_key' => 'apple',
                        ],
                    ],
                ],
                'target_skills' => [],
                'skill_awards' => [],
                'skill_regressions' => [],
                'hints' => [],
                'sensory_characteristics' => [],
                'gameplay' => [],
                'learning_objectives' => [],
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $game = Game::query()->where('routePath', 'match-fruits')->first();

        $this->assertNotNull($game);
        $this->assertSame(GameEngine::Matching, $game->engine);
        $this->assertSame('Drag the matching fruit', $game->matching_config['instruction']);
        $this->assertSame('apple', $game->matching_config['rounds'][0]['correct_key']);
        $this->assertSame($assetPath, $game->matching_config['rounds'][0]['center']['asset']);
        $this->assertSame($assetPath, $game->matching_config['rounds'][0]['choices'][0]['asset']);
        $this->assertSame('#ef4444', $game->matching_config['rounds'][0]['choices'][1]['color']);
    }

    public function test_admin_can_create_emotions_engine_game_with_face_rounds(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
        ]);

        $skill = Skill::query()->create([
            'name' => 'Social',
            'slug' => 'social',
            'category' => 'Foundation',
            'is_active' => true,
        ]);

        $happyPath = UploadedFile::fake()
            ->image('happy.png')
            ->store('games/emotions', 'public');
        $sadPath = UploadedFile::fake()
            ->image('sad.png')
            ->store('games/emotions', 'public');
        $voiceEn = UploadedFile::fake()
            ->create('happy-instruction.mp3', 100, 'audio/mpeg')
            ->store('games/voice', 'public');

        $this->actingAs($admin);

        Livewire::test(CreateGame::class)
            ->fillForm([
                'name' => 'Find The Feeling',
                'routePath' => 'find-feeling-cms',
                'engine' => GameEngine::Emotions->value,
                'status' => GameStatus::Active->value,
                'level' => GameLevel::One->value,
                'emotions_config' => [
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
                                    'asset' => [$happyPath],
                                ],
                                [
                                    'key' => 'sad',
                                    'label' => 'Sad',
                                    'media_type' => 'image',
                                    'asset' => [$sadPath],
                                ],
                            ],
                            'correct_key' => 'happy',
                            'voice' => [
                                'en' => [$voiceEn],
                            ],
                        ],
                    ],
                ],
                'target_skills' => [],
                'skill_awards' => [],
                'skill_regressions' => [],
                'hints' => [],
                'sensory_characteristics' => [],
                'gameplay' => [],
                'learning_objectives' => [],
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $game = Game::query()->where('routePath', 'find-feeling-cms')->first();

        $this->assertNotNull($game);
        $this->assertSame(GameEngine::Emotions, $game->engine);
        $this->assertNull($game->matching_config);
        $this->assertSame('Tap the correct face', $game->emotions_config['instruction']);
        $this->assertSame('Tap the happy face', $game->emotions_config['rounds'][0]['instruction']);
        $this->assertSame('happy', $game->emotions_config['rounds'][0]['correct_key']);
        $this->assertSame($happyPath, $game->emotions_config['rounds'][0]['choices'][0]['asset']);
        $this->assertSame('image', $game->emotions_config['rounds'][0]['choices'][0]['media_type']);
        $this->assertSame($sadPath, $game->emotions_config['rounds'][0]['choices'][1]['asset']);
        $this->assertSame($voiceEn, $game->emotions_config['rounds'][0]['voice']['en']);
    }

    public function test_admin_can_create_story_engine_game_with_pages(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
        ]);

        $illustrationPath = UploadedFile::fake()
            ->image('bathroom.png')
            ->store('games/story', 'public');
        $voiceEn = UploadedFile::fake()
            ->create('page-1.mp3', 100, 'audio/mpeg')
            ->store('games/voice', 'public');

        $this->actingAs($admin);

        Livewire::test(CreateGame::class)
            ->fillForm([
                'name' => 'Potty Story',
                'routePath' => 'potty-story-cms',
                'engine' => GameEngine::Story->value,
                'status' => GameStatus::Active->value,
                'level' => GameLevel::One->value,
                'available_on_web' => false,
                'available_on_mobile' => true,
                'story_config' => [
                    'pages' => [
                        [
                            'illustration' => [$illustrationPath],
                            'text' => [
                                'en' => 'Everybody uses the bathroom every single day.',
                                'am' => '',
                            ],
                            'voice' => [
                                'en' => [$voiceEn],
                            ],
                        ],
                    ],
                ],
                'target_skills' => [],
                'skill_awards' => [],
                'skill_regressions' => [],
                'hints' => [],
                'sensory_characteristics' => [],
                'gameplay' => [],
                'learning_objectives' => [],
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $game = Game::query()->where('routePath', 'potty-story-cms')->first();

        $this->assertNotNull($game);
        $this->assertSame(GameEngine::Story, $game->engine);
        $this->assertNull($game->matching_config);
        $this->assertNull($game->emotions_config);
        $this->assertSame(
            'Everybody uses the bathroom every single day.',
            $game->story_config['pages'][0]['text']['en'],
        );
        $this->assertSame($illustrationPath, $game->story_config['pages'][0]['illustration']);
        $this->assertSame($voiceEn, $game->story_config['pages'][0]['voice']['en']);
        $this->assertFalse($game->available_on_web);
        $this->assertTrue($game->available_on_mobile);
    }

    public function test_admin_can_create_speech_engine_game_with_rounds(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'is_admin' => true,
        ]);

        $skill = Skill::query()->create([
            'name' => 'Language',
            'slug' => 'language',
            'category' => 'Language',
            'is_active' => true,
        ]);

        $imagePath = UploadedFile::fake()
            ->image('ball.png')
            ->store('games/speech', 'public');
        $voiceEn = UploadedFile::fake()
            ->create('ball-en.mp3', 100, 'audio/mpeg')
            ->store('games/voice', 'public');

        $this->actingAs($admin);

        Livewire::test(CreateGame::class)
            ->fillForm([
                'name' => 'Say the Word',
                'routePath' => 'say-the-word-cms',
                'engine' => GameEngine::Speech->value,
                'status' => GameStatus::Active->value,
                'level' => GameLevel::One->value,
                'available_on_web' => true,
                'available_on_mobile' => true,
                'speech_config' => [
                    'instruction' => 'Listen, then say the word',
                    'skill' => $skill->slug,
                    'rounds' => [
                        [
                            'label' => 'Ball',
                            'intended_text' => 'ball',
                            'language' => 'eng',
                            'image' => [$imagePath],
                            'voice' => [
                                'en' => [$voiceEn],
                            ],
                        ],
                    ],
                ],
                'target_skills' => [],
                'skill_awards' => [],
                'skill_regressions' => [],
                'hints' => [],
                'sensory_characteristics' => [],
                'gameplay' => [],
                'learning_objectives' => [],
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $game = Game::query()->where('routePath', 'say-the-word-cms')->first();

        $this->assertNotNull($game);
        $this->assertSame(GameEngine::Speech, $game->engine);
        $this->assertNull($game->matching_config);
        $this->assertNull($game->emotions_config);
        $this->assertSame('Listen, then say the word', $game->speech_config['instruction']);
        $this->assertSame('ball', $game->speech_config['rounds'][0]['intended_text']);
        $this->assertSame('eng', $game->speech_config['rounds'][0]['language']);
        $this->assertSame($imagePath, $game->speech_config['rounds'][0]['image']);
        $this->assertSame($voiceEn, $game->speech_config['rounds'][0]['voice']['en']);
        $this->assertFalse($game->available_on_web);
        $this->assertTrue($game->available_on_mobile);
    }

    public function test_admin_can_create_matching_game_as_mobile_only(): void
    {
        $admin = User::factory()->create([
            'is_admin' => true,
        ]);

        $skill = Skill::query()->create([
            'name' => 'Matching',
            'slug' => 'matching',
            'category' => 'Foundation',
            'is_active' => true,
        ]);

        $this->actingAs($admin);

        Livewire::test(CreateGame::class)
            ->fillForm([
                'name' => 'Mobile Matching',
                'routePath' => 'mobile-matching',
                'engine' => GameEngine::Matching->value,
                'status' => GameStatus::Active->value,
                'level' => GameLevel::One->value,
                'available_on_web' => false,
                'available_on_mobile' => true,
                'matching_config' => [
                    'instruction' => 'Match the pair',
                    'skill' => $skill->slug,
                    'rounds' => [
                        [
                            'center' => [
                                'label' => 'Red',
                                'type' => 'color',
                                'color' => '#ff0000',
                            ],
                            'choices' => [
                                [
                                    'key' => 'red',
                                    'label' => 'Red',
                                    'type' => 'color',
                                    'color' => '#ff0000',
                                ],
                                [
                                    'key' => 'blue',
                                    'label' => 'Blue',
                                    'type' => 'color',
                                    'color' => '#0000ff',
                                ],
                            ],
                            'correct_key' => 'red',
                        ],
                    ],
                ],
                'target_skills' => [],
                'skill_awards' => [],
                'skill_regressions' => [],
                'hints' => [],
                'sensory_characteristics' => [],
                'gameplay' => [],
                'learning_objectives' => [],
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $game = Game::query()->where('routePath', 'mobile-matching')->first();

        $this->assertNotNull($game);
        $this->assertSame(GameEngine::Matching, $game->engine);
        $this->assertFalse($game->available_on_web);
        $this->assertTrue($game->available_on_mobile);
    }

    public function test_admin_can_filter_games_by_game_shell(): void
    {
        $admin = User::factory()->create([
            'is_admin' => true,
        ]);

        $matchingGame = Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors-admin-filter',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
        ]);

        $emotionsGame = Game::query()->create([
            'name' => 'Find Feeling',
            'routePath' => 'emotions-admin-filter',
            'engine' => GameEngine::Emotions,
            'status' => GameStatus::Active,
        ]);

        $reactGame = Game::query()->create([
            'name' => 'Trace Letters',
            'routePath' => 'trace-english-admin-filter',
            'engine' => GameEngine::React,
            'status' => GameStatus::Active,
        ]);

        $this->actingAs($admin);

        Livewire::test(ListGames::class)
            ->assertCanSeeTableRecords([$matchingGame, $emotionsGame, $reactGame])
            ->filterTable('engine', GameEngine::Matching->value)
            ->assertCanSeeTableRecords([$matchingGame])
            ->assertCanNotSeeTableRecords([$emotionsGame, $reactGame])
            ->filterTable('engine', GameEngine::Emotions->value)
            ->assertCanSeeTableRecords([$emotionsGame])
            ->assertCanNotSeeTableRecords([$matchingGame, $reactGame])
            ->filterTable('engine', GameEngine::React->value)
            ->assertCanSeeTableRecords([$reactGame])
            ->assertCanNotSeeTableRecords([$matchingGame, $emotionsGame]);
    }
}
