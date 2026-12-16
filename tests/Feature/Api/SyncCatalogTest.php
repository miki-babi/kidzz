<?php

namespace Tests\Feature\Api;

use App\Enums\OnboardingQuestionType;
use App\Models\ContentVersion;
use App\Models\Game;
use App\Models\OnboardingQuestion;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SyncCatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_requires_authentication(): void
    {
        $this->getJson('/api/sync/catalog')->assertUnauthorized();
    }

    public function test_catalog_returns_games_with_scoring_config(): void
    {
        Sanctum::actingAs(User::factory()->guest()->create());

        $skill = Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'is_scored' => true,
            'max_score' => 3,
        ]);

        $game = Game::factory()->create([
            'target_skills' => [['skill_id' => $skill->id, 'score_range' => '0-2']],
            'skill_awards' => [['skill_id' => $skill->id, 'award' => 1]],
            'skill_regressions' => [['skill_id' => $skill->id, 'regression' => 1]],
            'min_age' => 3,
            'max_age' => 7,
            'hint_penalty_threshold' => 2,
            'retry_penalty_threshold' => 3,
            'score_regression' => 5,
        ]);

        $response = $this->getJson('/api/sync/catalog');

        $response->assertOk()
            ->assertJsonPath('unchanged', false)
            ->assertJsonPath('games.0.routePath', $game->routePath)
            ->assertJsonPath('games.0.min_age', 3)
            ->assertJsonPath('games.0.max_age', 7)
            ->assertJsonPath('games.0.hint_penalty_threshold', 2)
            ->assertJsonPath('games.0.retry_penalty_threshold', 3)
            ->assertJsonPath('games.0.score_regression', 5)
            ->assertJsonPath('games.0.hint_used', false)
            ->assertJsonPath('games.0.target_skills.0.skill_id', $skill->id)
            ->assertJsonPath('games.0.target_skills.0.score_range', '0-2')
            ->assertJsonPath('games.0.skill_awards.0.award', 1)
            ->assertJsonPath('games.0.skill_regressions.0.regression', 1);
    }

    public function test_catalog_returns_active_skills(): void
    {
        Sanctum::actingAs(User::factory()->guest()->create());

        Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention',
            'category' => 'Pre-Game Domain',
            'description' => 'Orienting to a shared target.',
            'is_active' => true,
            'is_scored' => true,
            'max_score' => 3,
        ]);

        Skill::query()->create([
            'name' => 'Inactive Skill',
            'slug' => 'inactive-skill',
            'category' => 'Legacy',
            'is_active' => false,
            'is_scored' => true,
            'max_score' => 100,
        ]);

        $response = $this->getJson('/api/sync/catalog');

        $response->assertOk();
        $skills = collect($response->json('skills'));

        $this->assertTrue($skills->contains('slug', 'attention'));
        $this->assertFalse($skills->contains('slug', 'inactive-skill'));

        $attention = $skills->firstWhere('slug', 'attention');
        $this->assertSame(3, $attention['max_score']);
        $this->assertTrue($attention['is_scored']);
    }

    public function test_catalog_returns_onboarding_map_with_skill_weights(): void
    {
        Sanctum::actingAs(User::factory()->guest()->create());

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

        $choice = $question->choices()->create([
            'label' => 'Uses words',
            'value' => '2',
            'order' => 0,
        ]);

        $choice->choiceScores()->create([
            'skill_id' => $skill->id,
            'score' => 2,
        ]);

        $response = $this->getJson('/api/sync/catalog');

        $response->assertOk()
            ->assertJsonPath('onboarding_map.questions.0.id', $question->id)
            ->assertJsonPath('onboarding_map.questions.0.profile_key', 'communication')
            ->assertJsonPath('onboarding_map.questions.0.choices.0.id', $choice->id)
            ->assertJsonPath('onboarding_map.questions.0.choices.0.value', '2')
            ->assertJsonPath('onboarding_map.questions.0.choices.0.skill_scores.0.skill_id', $skill->id)
            ->assertJsonPath('onboarding_map.questions.0.choices.0.skill_scores.0.score', 2);
    }

    public function test_catalog_includes_audio_payload(): void
    {
        Sanctum::actingAs(User::factory()->guest()->create());

        $this->getJson('/api/sync/catalog')
            ->assertOk()
            ->assertJsonStructure(['audio' => ['background_music', 'encouragement']]);
    }

    public function test_since_version_returns_unchanged_without_payload(): void
    {
        Sanctum::actingAs(User::factory()->guest()->create());

        $version = ContentVersion::current();

        $response = $this->getJson('/api/sync/catalog?since_version='.$version);

        $response->assertOk()
            ->assertJsonPath('unchanged', true)
            ->assertJsonPath('content_version', $version)
            ->assertJsonMissingPath('games');
    }

    public function test_older_since_version_returns_full_payload(): void
    {
        Sanctum::actingAs(User::factory()->guest()->create());

        ContentVersion::bump();
        $version = ContentVersion::current();

        $response = $this->getJson('/api/sync/catalog?since_version='.($version - 1));

        $response->assertOk()
            ->assertJsonPath('unchanged', false)
            ->assertJsonPath('content_version', $version);
    }

    public function test_content_version_bumps_when_game_changes(): void
    {
        $before = ContentVersion::current();

        Game::factory()->create();

        $this->assertGreaterThan($before, ContentVersion::current());
    }

    public function test_content_version_bumps_when_game_deleted(): void
    {
        $game = Game::factory()->create();
        $before = ContentVersion::current();

        $game->delete();

        $this->assertGreaterThan($before, ContentVersion::current());
    }

    public function test_non_mobile_games_are_excluded(): void
    {
        Sanctum::actingAs(User::factory()->guest()->create());

        Game::factory()->create(['available_on_mobile' => false, 'name' => 'Web Only Game']);

        $response = $this->getJson('/api/sync/catalog');

        $response->assertOk();
        $this->assertFalse(collect($response->json('games'))->contains('name', 'Web Only Game'));
    }
}
