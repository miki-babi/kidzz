<?php

namespace Tests\Feature;

use App\Enums\GameQueueStatus;
use App\Enums\GameStatus;
use App\Enums\OnboardingQuestionType;
use App\Enums\SkillScoreEventType;
use App\Models\Game;
use App\Models\OnboardingChoiceScore;
use App\Models\OnboardingQuestion;
use App\Models\Skill;
use App\Models\User;
use App\Models\UserGameQueue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OnboardingWizardTest extends TestCase
{
    use RefreshDatabase;

    public function test_onboarded_users_are_redirected_from_onboarding_page(): void
    {
        $user = User::factory()->create([
            'onboarded' => true,
        ]);

        $this->actingAs($user)
            ->get(route('onboarding'))
            ->assertRedirect(route('dashboard'));
    }

    public function test_onboarding_page_returns_grouped_steps(): void
    {
        $user = User::factory()->create([
            'onboarded' => false,
        ]);

        $question = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'What is your child\'s name?',
            'type' => OnboardingQuestionType::Text,
            'is_required' => true,
            'order' => 1,
            'profile_key' => 'child_name',
        ]);

        $choiceQuestion = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'Gender (optional)',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => false,
            'order' => 2,
            'placeholder' => 'Select gender (optional)',
        ]);

        $choice = $choiceQuestion->choices()->create([
            'label' => 'Male',
            'value' => 'male',
            'order' => 0,
        ]);

        $choiceQuestion->update([
            'default_choice_id' => $choice->id,
        ]);

        $this->actingAs($user)
            ->get(route('onboarding'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('onboarding')
                ->has('steps', 1)
                ->where('childNameQuestionId', $question->id)
                ->where('steps.0.stepId', 1)
                ->has('steps.0.questions', 2)
                ->where('steps.0.questions.0.id', $question->id)
                ->where('steps.0.questions.1.placeholder', 'Select gender (optional)')
                ->where('steps.0.questions.1.defaultChoiceId', $choice->id)
                ->where('steps.0.questions.1.choices.0.id', $choice->id),
            );
    }

    public function test_onboarding_store_persists_answers_and_marks_user_onboarded(): void
    {
        $user = User::factory()->create([
            'onboarded' => false,
        ]);

        $textQuestion = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'What is your child\'s name?',
            'type' => OnboardingQuestionType::Text,
            'is_required' => true,
            'order' => 1,
            'profile_key' => 'child_name',
        ]);

        $choiceQuestion = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'Age range',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 2,
        ]);

        $choice = $choiceQuestion->choices()->create([
            'label' => '4 - 6 years',
            'value' => '5',
            'order' => 0,
        ]);

        $this->actingAs($user)
            ->post(route('onboarding.store'), [
                'answers' => [
                    [
                        'question_id' => $textQuestion->id,
                        'value' => 'Alex',
                    ],
                    [
                        'question_id' => $choiceQuestion->id,
                        'choice_id' => $choice->id,
                    ],
                ],
            ])
            ->assertRedirect(route('dashboard'));

        $user->refresh();

        $this->assertTrue($user->onboarded);
        $this->assertDatabaseHas('onboarding_answers', [
            'user_id' => $user->id,
            'question_id' => $textQuestion->id,
            'value' => 'Alex',
        ]);
        $this->assertDatabaseHas('onboarding_answers', [
            'user_id' => $user->id,
            'question_id' => $choiceQuestion->id,
            'choice_id' => $choice->id,
        ]);
        $this->assertDatabaseHas('user_profiles', [
            'user_id' => $user->id,
            'child_name' => 'Alex',
            'age' => 5,
        ]);
    }

    public function test_onboarded_users_cannot_resubmit_onboarding(): void
    {
        $user = User::factory()->create([
            'onboarded' => true,
        ]);

        $question = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'What is your child\'s name?',
            'type' => OnboardingQuestionType::Text,
            'is_required' => true,
            'order' => 1,
            'profile_key' => 'child_name',
        ]);

        $this->actingAs($user)
            ->post(route('onboarding.store'), [
                'answers' => [
                    [
                        'question_id' => $question->id,
                        'value' => 'Alex',
                    ],
                ],
            ])
            ->assertRedirect(route('dashboard'));

        $this->assertDatabaseMissing('onboarding_answers', [
            'user_id' => $user->id,
            'question_id' => $question->id,
        ]);
    }

    public function test_onboarding_store_persists_gender_from_profile_question(): void
    {
        $user = User::factory()->create([
            'onboarded' => false,
        ]);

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
            'order' => 1,
        ]);

        $this->actingAs($user)
            ->post(route('onboarding.store'), [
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
            ->assertRedirect(route('dashboard'));

        $this->assertDatabaseHas('user_profiles', [
            'user_id' => $user->id,
            'child_name' => 'Sara',
            'gender' => 'female',
        ]);
    }

    public function test_onboarding_page_returns_gender_question_for_welcome_screen(): void
    {
        $user = User::factory()->create([
            'onboarded' => false,
        ]);

        OnboardingQuestion::query()->create([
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

        $maleChoice = $genderQuestion->choices()->create([
            'label' => 'Male',
            'value' => 'male',
            'order' => 0,
        ]);

        $femaleChoice = $genderQuestion->choices()->create([
            'label' => 'Female',
            'value' => 'female',
            'order' => 1,
        ]);

        $this->actingAs($user)
            ->get(route('onboarding'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('onboarding')
                ->where('genderQuestion.id', $genderQuestion->id)
                ->where('genderQuestion.choices.0.id', $maleChoice->id)
                ->where('genderQuestion.choices.0.value', 'male')
                ->where('genderQuestion.choices.1.id', $femaleChoice->id)
                ->where('genderQuestion.choices.1.value', 'female'),
            );
    }

    public function test_onboarding_store_seeds_skill_scores_and_game_queue(): void
    {
        $user = User::factory()->create([
            'onboarded' => false,
        ]);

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

        Game::query()->create([
            'name' => 'Second Game',
            'routePath' => 'second-game',
            'status' => GameStatus::Active,
            'target_skills' => [
                ['skill_id' => $skill->id, 'score_range' => '20-40'],
            ],
        ]);

        $this->actingAs($user)
            ->post(route('onboarding.store'), [
                'answers' => [
                    [
                        'question_id' => $question->id,
                        'choice_id' => $choice->id,
                    ],
                ],
            ])
            ->assertRedirect(route('dashboard'));

        $this->assertDatabaseHas('scores', [
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 40,
        ]);

        $this->assertDatabaseHas('skill_score_histories', [
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'event_type' => SkillScoreEventType::Onboarding->value,
            'score_before' => 0,
            'score_after' => 40,
            'delta' => 40,
        ]);

        $this->assertSame(
            2,
            UserGameQueue::query()
                ->where('user_id', $user->id)
                ->where('status', GameQueueStatus::Pending)
                ->count(),
        );
    }

    public function test_onboarding_store_validates_required_questions(): void
    {
        $user = User::factory()->create([
            'onboarded' => false,
        ]);

        $question = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'What is your child\'s name?',
            'type' => OnboardingQuestionType::Text,
            'is_required' => true,
            'order' => 1,
            'profile_key' => 'child_name',
        ]);

        $this->actingAs($user)
            ->post(route('onboarding.store'), [
                'answers' => [],
            ])
            ->assertSessionHasErrors();

        $this->assertFalse($user->fresh()->onboarded);
        $this->assertDatabaseMissing('onboarding_answers', [
            'user_id' => $user->id,
            'question_id' => $question->id,
        ]);
    }

    public function test_onboarding_store_rejects_invalid_choice_for_question(): void
    {
        $user = User::factory()->create([
            'onboarded' => false,
        ]);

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

        $validChoice = $question->choices()->create([
            'label' => '4 - 6 years',
            'value' => '5',
            'order' => 0,
        ]);

        $invalidChoice = $otherQuestion->choices()->create([
            'label' => 'Male',
            'value' => 'male',
            'order' => 0,
        ]);

        $this->actingAs($user)
            ->post(route('onboarding.store'), [
                'answers' => [
                    [
                        'question_id' => $question->id,
                        'choice_id' => $invalidChoice->id,
                    ],
                ],
            ])
            ->assertSessionHasErrors();

        $this->assertFalse($user->fresh()->onboarded);
        $this->assertDatabaseMissing('onboarding_answers', [
            'user_id' => $user->id,
            'choice_id' => $validChoice->id,
        ]);
    }
}
