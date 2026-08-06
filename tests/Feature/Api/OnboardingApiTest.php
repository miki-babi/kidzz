<?php

namespace Tests\Feature\Api;

use App\Enums\GameQueueStatus;
use App\Enums\GameStatus;
use App\Enums\OnboardingQuestionType;
use App\Models\Game;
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

    public function test_onboarding_returns_only_mobile_steps()
    {
        $user = User::factory()->create(['onboarded' => false]);

        OnboardingQuestion::query()->create([
            'step_id' => 0,
            'question' => 'What is your child\'s name?',
            'type' => OnboardingQuestionType::Text,
            'is_required' => true,
            'order' => 0,
            'profile_key' => 'child_name',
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

        Sanctum::actingAs($user);

        $this->getJson('/api/onboarding')
            ->assertOk()
            ->assertJsonCount(1, 'steps')
            ->assertJsonPath('steps.0.stepId', 1)
            ->assertJsonPath('steps.0.questions.0.id', $question->id)
            ->assertJsonPath('steps.0.questions.0.type', OnboardingQuestionType::SingleChoice->value)
            ->assertJsonPath('steps.0.questions.0.choices.0.id', $choice->id);
    }

    public function test_onboarding_store_marks_user_onboarded_and_generates_queue()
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

        Game::factory()->create([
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
        ])
            ->assertOk()
            ->assertJson(['onboarded' => true]);

        $this->assertTrue($user->fresh()->onboarded);
        $this->assertDatabaseHas('onboarding_answers', [
            'user_id' => $user->id,
            'question_id' => $question->id,
            'choice_id' => $choice->id,
        ]);
        $this->assertSame(
            1,
            UserGameQueue::query()->where('user_id', $user->id)->where('status', GameQueueStatus::Pending)->count(),
        );
    }

    public function test_onboarding_store_rejects_choice_from_another_question()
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
            'question' => 'Gender',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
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
        ])->assertStatus(422);

        $this->assertFalse($user->fresh()->onboarded);
        $this->assertDatabaseMissing('onboarding_answers', [
            'user_id' => $user->id,
        ]);
    }
}
