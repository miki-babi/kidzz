<?php

namespace Tests\Feature\Api;

use App\Enums\OnboardingQuestionType;
use App\Models\OnboardingQuestion;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class OnboardingApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_fetch_onboarding(): void
    {
        $this->getJson('/api/onboarding')->assertUnauthorized();
    }

    public function test_unboarded_user_can_fetch_onboarding_payload(): void
    {
        $user = User::factory()->create([
            'onboarded' => false,
        ]);

        $nameQuestion = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'What is your child\'s name?',
            'type' => OnboardingQuestionType::Text,
            'is_required' => true,
            'order' => 1,
            'profile_key' => 'child_name',
        ]);

        $genderQuestion = OnboardingQuestion::query()->create([
            'step_id' => 0,
            'question' => 'Gender',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => false,
            'order' => 0,
            'profile_key' => 'gender',
        ]);

        $male = $genderQuestion->choices()->create([
            'label' => 'Male',
            'value' => 'male',
            'order' => 0,
        ]);

        $ageQuestion = OnboardingQuestion::query()->create([
            'step_id' => 0,
            'question' => 'Age',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 1,
            'profile_key' => 'age',
        ]);

        $ageChoice = $ageQuestion->choices()->create([
            'label' => '5 years',
            'value' => '5',
            'order' => 0,
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/onboarding')
            ->assertOk()
            ->assertJsonPath('childNameQuestionId', $nameQuestion->id)
            ->assertJsonPath('steps.0.stepId', 1)
            ->assertJsonPath('steps.0.questions.0.id', $nameQuestion->id)
            ->assertJsonPath('genderQuestion.id', $genderQuestion->id)
            ->assertJsonPath('genderQuestion.choices.0.id', $male->id)
            ->assertJsonPath('genderQuestion.choices.0.value', 'male')
            ->assertJsonPath('ageQuestion.id', $ageQuestion->id)
            ->assertJsonPath('ageQuestion.choices.0.id', $ageChoice->id)
            ->assertJsonPath('ageQuestion.choices.0.value', '5')
            ->assertJsonPath('ageQuestion.choices.0.label', '5 years');
    }

    public function test_onboarded_user_cannot_fetch_onboarding_again(): void
    {
        $user = User::factory()->create([
            'onboarded' => true,
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/onboarding')
            ->assertStatus(409)
            ->assertJsonPath('user.onboarded', true);
    }

    public function test_unboarded_user_can_submit_onboarding_answers(): void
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

        Sanctum::actingAs($user);

        $this->postJson('/api/onboarding', [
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
            ->assertOk()
            ->assertJsonPath('user.onboarded', true);

        $user->refresh();

        $this->assertTrue($user->onboarded);
        $this->assertDatabaseHas('user_profiles', [
            'user_id' => $user->id,
            'child_name' => 'Alex',
            'age' => 5,
        ]);
    }

    public function test_onboarded_user_cannot_submit_onboarding_again(): void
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

        Sanctum::actingAs($user);

        $this->postJson('/api/onboarding', [
            'answers' => [
                [
                    'question_id' => $question->id,
                    'value' => 'Alex',
                ],
            ],
        ])
            ->assertStatus(409)
            ->assertJsonPath('user.onboarded', true);

        $this->assertDatabaseMissing('onboarding_answers', [
            'user_id' => $user->id,
            'question_id' => $question->id,
        ]);
    }
}
