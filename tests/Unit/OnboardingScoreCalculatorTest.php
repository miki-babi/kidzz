<?php

namespace Tests\Unit;

use App\Enums\OnboardingQuestionType;
use App\Models\OnboardingAnswer;
use App\Models\OnboardingChoiceScore;
use App\Models\OnboardingQuestion;
use App\Models\OnboardingQuestionChoice;
use App\Models\Skill;
use App\Models\User;
use App\Services\OnboardingScoreCalculator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OnboardingScoreCalculatorTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_assigns_domain_score_from_user_answer(): void
    {
        $user = User::factory()->create();

        $communication = Skill::query()->create([
            'name' => 'Communication',
            'slug' => 'communication',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        $question = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'How does your child communicate?',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 1,
        ]);

        $choice = OnboardingQuestionChoice::query()->create([
            'question_id' => $question->id,
            'label' => 'Uses short sentences',
            'value' => 'short_phrases',
            'order' => 0,
        ]);

        OnboardingChoiceScore::query()->create([
            'choice_id' => $choice->id,
            'skill_id' => $communication->id,
            'score' => 3,
        ]);

        OnboardingAnswer::query()->create([
            'user_id' => $user->id,
            'question_id' => $question->id,
            'choice_id' => $choice->id,
        ]);

        $totals = app(OnboardingScoreCalculator::class)->calculate($user);

        $this->assertCount(1, $totals);
        $this->assertSame(3, $totals->firstWhere('skill_id', $communication->id)['score']);
    }

    public function test_it_uses_latest_answer_for_a_domain_instead_of_summing(): void
    {
        $user = User::factory()->create();

        $attention = Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        $firstQuestion = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'First attention question?',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 1,
        ]);

        $secondQuestion = OnboardingQuestion::query()->create([
            'step_id' => 2,
            'question' => 'Second attention question?',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 1,
        ]);

        $firstChoice = OnboardingQuestionChoice::query()->create([
            'question_id' => $firstQuestion->id,
            'label' => 'Briefly',
            'value' => '1',
            'order' => 0,
        ]);

        $secondChoice = OnboardingQuestionChoice::query()->create([
            'question_id' => $secondQuestion->id,
            'label' => 'Readily',
            'value' => '3',
            'order' => 0,
        ]);

        foreach ([[$firstChoice, 1], [$secondChoice, 3]] as [$choice, $score]) {
            OnboardingChoiceScore::query()->create([
                'choice_id' => $choice->id,
                'skill_id' => $attention->id,
                'score' => $score,
            ]);
        }

        foreach ([[$firstQuestion, $firstChoice], [$secondQuestion, $secondChoice]] as [$question, $choice]) {
            OnboardingAnswer::query()->create([
                'user_id' => $user->id,
                'question_id' => $question->id,
                'choice_id' => $choice->id,
            ]);
        }

        $totals = app(OnboardingScoreCalculator::class)->calculate($user);

        $this->assertSame(3, $totals->firstWhere('skill_id', $attention->id)['score']);
    }

    public function test_it_includes_negative_scores_before_service_clamping(): void
    {
        $user = User::factory()->create();

        $matching = Skill::query()->create([
            'name' => 'Cognitive / Matching',
            'slug' => 'matching',
            'category' => 'Pre-Game Domain',
            'is_active' => true,
            'max_score' => 3,
        ]);

        $question = OnboardingQuestion::query()->create([
            'step_id' => 1,
            'question' => 'Can your child match objects?',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 1,
        ]);

        $choice = OnboardingQuestionChoice::query()->create([
            'question_id' => $question->id,
            'label' => 'No',
            'value' => 'no',
            'order' => 0,
        ]);

        OnboardingChoiceScore::query()->create([
            'choice_id' => $choice->id,
            'skill_id' => $matching->id,
            'score' => -1,
        ]);

        OnboardingAnswer::query()->create([
            'user_id' => $user->id,
            'question_id' => $question->id,
            'choice_id' => $choice->id,
        ]);

        $totals = app(OnboardingScoreCalculator::class)->calculate($user);

        $this->assertSame(-1, $totals->first()['score']);
    }
}
