<?php

namespace Tests\Feature\Api;

use App\Enums\GameQueueStatus;
use App\Enums\GameStatus;
use App\Enums\OnboardingQuestionType;
use App\Models\Game;
use App\Models\OnboardingChoiceScore;
use App\Models\OnboardingQuestion;
use App\Models\Skill;
use App\Models\User;
use App\Models\UserGameQueue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class OnboardingApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_get_questions_requires_authentication(): void
    {
        $this->getJson('/api/onboarding')->assertUnauthorized();
    }

    public function test_get_questions_returns_grouped_steps(): void
    {
        $user = User::factory()->create(['onboarded' => false]);

        $question = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'How does your child communicate?',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 1,
            'profile_key' => 'speech_level',
        ]);

        $choice = $question->choices()->create([
            'label' => 'Uses short sentences',
            'value' => 'short_phrases',
            'order' => 0,
        ]);

        $childNameQuestion = OnboardingQuestion::query()->create([
            'step_id' => 0,
            'question' => 'What is your child\'s name?',
            'type' => OnboardingQuestionType::Text,
            'is_required' => true,
            'order' => 0,
            'profile_key' => 'child_name',
        ]);

        $genderQuestion = OnboardingQuestion::query()->create([
            'step_id' => 0,
            'question' => 'Gender',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 1,
            'profile_key' => 'gender',
        ]);

        $genderChoice = $genderQuestion->choices()->create([
            'label' => 'Female',
            'value' => 'female',
            'order' => 0,
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/onboarding')
            ->assertOk()
            ->assertJsonPath('childNameQuestionId', $childNameQuestion->id)
            ->assertJsonPath('genderQuestion.id', $genderQuestion->id)
            ->assertJsonPath('genderQuestion.choices.0.id', $genderChoice->id)
            ->assertJsonCount(1, 'steps')
            ->assertJsonPath('steps.0.stepId', 1)
            ->assertJsonPath('steps.0.questions.0.id', $question->id)
            ->assertJsonPath('steps.0.questions.0.profileKey', 'speech_level')
            ->assertJsonPath('steps.0.questions.0.choices.0.id', $choice->id);
    }

    public function test_store_persists_answers_and_marks_user_onboarded(): void
    {
        $user = User::factory()->create(['onboarded' => false]);

        $textQuestion = OnboardingQuestion::query()->create([
            'step_id' => 0,
            'question' => 'What is your child\'s name?',
            'type' => OnboardingQuestionType::Text,
            'is_required' => true,
            'order' => 0,
            'profile_key' => 'child_name',
        ]);

        $genderQuestion = OnboardingQuestion::query()->create([
            'step_id' => 0,
            'question' => 'Gender',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 1,
            'profile_key' => 'gender',
        ]);

        $femaleChoice = $genderQuestion->choices()->create([
            'label' => 'Female',
            'value' => 'female',
            'order' => 0,
        ]);

        Sanctum::actingAs($user);

        $this->postJson('/api/onboarding', [
            'answers' => [
                [
                    'question_id' => $textQuestion->id,
                    'value' => 'Sara',
                ],
                [
                    'question_id' => $genderQuestion->id,
                    'choice_id' => $femaleChoice->id,
                ],
            ],
        ])
            ->assertOk()
            ->assertJsonPath('message', 'Onboarding completed successfully.');

        $this->assertTrue($user->fresh()->onboarded);
        $this->assertDatabaseHas('user_profiles', [
            'user_id' => $user->id,
            'child_name' => 'Sara',
            'gender' => 'female',
        ]);
        $this->assertDatabaseHas('onboarding_answers', [
            'user_id' => $user->id,
            'question_id' => $genderQuestion->id,
            'choice_id' => $femaleChoice->id,
        ]);
    }

    public function test_store_seeds_skill_scores_and_game_queue(): void
    {
        $user = User::factory()->create(['onboarded' => false]);

        $skill = Skill::query()->create([
            'name' => 'Language',
            'slug' => 'language',
            'category' => 'Communication',
            'is_active' => true,
        ]);

        $question = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'How does your child communicate?',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 1,
        ]);

        $choice = $question->choices()->create([
            'label' => 'Uses short sentences',
            'value' => 'short_phrases',
            'order' => 0,
        ]);

        OnboardingChoiceScore::query()->create([
            'choice_id' => $choice->id,
            'skill_id' => $skill->id,
            'score' => 40,
        ]);

        Game::query()->create([
            'name' => 'Recommended Game',
            'routePath' => 'recommended-game',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '30-50'],
            ],
        ]);

        Sanctum::actingAs($user);

        $this->postJson('/api/onboarding', [
            'answers' => [
                [
                    'question_id' => $question->id,
                    'choice_id' => $choice->id,
                ],
            ],
        ])->assertOk();

        $this->assertTrue($user->fresh()->onboarded);
        $this->assertDatabaseHas('scores', [
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 40,
        ]);
        $this->assertSame(
            1,
            UserGameQueue::query()
                ->where('user_id', $user->id)
                ->where('status', GameQueueStatus::Pending)
                ->count(),
        );
    }

    public function test_store_rejects_invalid_payload(): void
    {
        $user = User::factory()->create(['onboarded' => false]);

        OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'What is your child\'s name?',
            'type' => OnboardingQuestionType::Text,
            'is_required' => true,
            'order' => 1,
            'profile_key' => 'child_name',
        ]);

        Sanctum::actingAs($user);

        $this->postJson('/api/onboarding', [
            'answers' => [],
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['answers']);

        $this->assertFalse($user->fresh()->onboarded);
    }

    public function test_store_rejects_invalid_choice_for_question(): void
    {
        $user = User::factory()->create(['onboarded' => false]);

        $question = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'Age range',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 1,
        ]);

        $otherQuestion = OnboardingQuestion::query()->create([
            'step_id' => 2,
            'question' => 'Gender (optional)',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => false,
            'order' => 1,
        ]);

        $invalidChoice = $otherQuestion->choices()->create([
            'label' => 'Male',
            'value' => 'male',
            'order' => 0,
        ]);

        Sanctum::actingAs($user);

        $this->postJson('/api/onboarding', [
            'answers' => [
                [
                    'question_id' => $question->id,
                    'choice_id' => $invalidChoice->id,
                ],
            ],
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['answers.0.choice_id']);

        $this->assertFalse($user->fresh()->onboarded);
    }
}
