<?php

namespace Tests\Feature\Admin;

use App\Enums\OnboardingQuestionType;
use App\Models\OnboardingChoiceScore;
use App\Models\OnboardingQuestion;
use App\Models\OnboardingQuestionChoice;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OnboardingQuestionCrudTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['is_admin' => true]);
    }

    private function skill(): Skill
    {
        return Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);
    }

    public function test_admin_can_create_question_with_choices_and_skill_scores(): void
    {
        $skill = $this->skill();

        $this->actingAs($this->admin())
            ->post('/admin/onboarding-questions', [
                'step_id' => 1,
                'question' => 'How does your child communicate?',
                'type' => OnboardingQuestionType::SingleChoice->value,
                'is_required' => true,
                'order' => 1,
                'choices' => [
                    [
                        'label' => 'Uses short sentences',
                        'value' => 'short_phrases',
                        'order' => 0,
                        'choice_scores' => [
                            ['skill_id' => $skill->id, 'score' => 3],
                        ],
                    ],
                    [
                        'label' => 'Uses single words',
                        'value' => 'single_words',
                        'order' => 1,
                        'choice_scores' => [
                            ['skill_id' => $skill->id, 'score' => 1],
                        ],
                    ],
                ],
            ])
            ->assertSessionHasNoErrors();

        $question = OnboardingQuestion::query()
            ->where('question', 'How does your child communicate?')
            ->first();

        $this->assertNotNull($question);
        $this->assertSame(2, $question->choices()->count());
        $this->assertSame(
            3,
            OnboardingChoiceScore::query()
                ->where('skill_id', $skill->id)
                ->whereHas('choice', fn ($query) => $query->where('value', 'short_phrases'))
                ->value('score'),
        );
    }

    public function test_default_choice_index_is_remapped_after_create(): void
    {
        $this->actingAs($this->admin())
            ->post('/admin/onboarding-questions', [
                'step_id' => 1,
                'question' => 'Pick a level',
                'type' => OnboardingQuestionType::SingleChoice->value,
                'is_required' => true,
                'order' => 1,
                'default_choice_index' => 1,
                'choices' => [
                    ['label' => 'Easy', 'value' => 'easy', 'order' => 0, 'choice_scores' => []],
                    ['label' => 'Medium', 'value' => 'medium', 'order' => 1, 'choice_scores' => []],
                ],
            ])
            ->assertSessionHasNoErrors();

        $question = OnboardingQuestion::query()->where('question', 'Pick a level')->first();
        $medium = $question->choices()->where('value', 'medium')->first();

        $this->assertSame($medium->id, $question->default_choice_id);
    }

    public function test_admin_can_update_question_and_sync_choices(): void
    {
        $skill = $this->skill();
        $question = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'Original question',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 1,
        ]);
        $keep = OnboardingQuestionChoice::query()->create([
            'question_id' => $question->id,
            'label' => 'Keep me',
            'value' => 'keep',
            'order' => 0,
        ]);
        $drop = OnboardingQuestionChoice::query()->create([
            'question_id' => $question->id,
            'label' => 'Drop me',
            'value' => 'drop',
            'order' => 1,
        ]);
        OnboardingChoiceScore::query()->create([
            'choice_id' => $keep->id,
            'skill_id' => $skill->id,
            'score' => 1,
        ]);

        $this->actingAs($this->admin())
            ->put("/admin/onboarding-questions/{$question->id}", [
                'step_id' => 1,
                'question' => 'Updated question',
                'type' => OnboardingQuestionType::SingleChoice->value,
                'is_required' => false,
                'order' => 1,
                'choices' => [
                    [
                        'id' => $keep->id,
                        'label' => 'Keep me updated',
                        'value' => 'keep',
                        'order' => 0,
                        'choice_scores' => [
                            ['skill_id' => $skill->id, 'score' => 2],
                        ],
                    ],
                    [
                        'id' => null,
                        'label' => 'New choice',
                        'value' => 'new',
                        'order' => 1,
                        'choice_scores' => [],
                    ],
                ],
            ])
            ->assertSessionHasNoErrors();

        $question->refresh();
        $this->assertSame('Updated question', $question->question);
        $this->assertFalse($question->is_required);
        $this->assertDatabaseMissing('onboarding_question_choices', ['id' => $drop->id]);
        $this->assertDatabaseHas('onboarding_question_choices', [
            'id' => $keep->id,
            'label' => 'Keep me updated',
        ]);
        $this->assertDatabaseHas('onboarding_question_choices', [
            'question_id' => $question->id,
            'value' => 'new',
        ]);
        $this->assertSame(
            2,
            OnboardingChoiceScore::query()
                ->where('choice_id', $keep->id)
                ->value('score'),
        );
    }

    public function test_admin_can_delete_question(): void
    {
        $question = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'Doomed',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 1,
        ]);

        $this->actingAs($this->admin())
            ->delete("/admin/onboarding-questions/{$question->id}")
            ->assertRedirect('/admin/onboarding-questions');

        $this->assertDatabaseMissing('onboarding_questions', ['id' => $question->id]);
    }

    public function test_validation_rejects_invalid_type(): void
    {
        $this->actingAs($this->admin())
            ->post('/admin/onboarding-questions', [
                'step_id' => 1,
                'question' => 'Bad type',
                'type' => 'not-a-type',
                'is_required' => true,
                'order' => 1,
                'choices' => [],
            ])
            ->assertSessionHasErrors(['type']);
    }
}
