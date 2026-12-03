<?php

namespace Tests\Feature;

use App\Enums\OnboardingQuestionType;
use App\Models\OnboardingChoiceScore;
use App\Models\OnboardingQuestion;
use App\Models\Skill;
use Database\Seeders\OnboardingQuestionSeeder;
use Database\Seeders\SkillSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OnboardingQuestionSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_seeds_pre_game_assessment_questions_and_choices(): void
    {
        $this->seed([
            SkillSeeder::class,
            OnboardingQuestionSeeder::class,
        ]);

        $this->assertSame(10, OnboardingQuestion::query()->count());
        $this->assertSame(7, Skill::query()->count());
        $this->assertSame(29, OnboardingChoiceScore::query()->count());

        $profileQuestion = OnboardingQuestion::query()
            ->where('profile_key', 'child_name')
            ->first();

        $this->assertNotNull($profileQuestion);
        $this->assertSame(OnboardingQuestionType::Text, $profileQuestion->type);
        $this->assertSame(0, $profileQuestion->step_id);

        $genderQuestion = OnboardingQuestion::query()
            ->where('profile_key', 'gender')
            ->with('choices')
            ->first();

        $this->assertNotNull($genderQuestion);
        $this->assertSame(OnboardingQuestionType::SingleChoice, $genderQuestion->type);
        $this->assertSame(0, $genderQuestion->step_id);
        $this->assertCount(2, $genderQuestion->choices);
        $this->assertSame(['male', 'female'], $genderQuestion->choices->sortBy('order')->pluck('value')->values()->all());

        $ageQuestion = OnboardingQuestion::query()
            ->where('profile_key', 'age')
            ->with('choices')
            ->first();

        $this->assertNotNull($ageQuestion);
        $this->assertSame(OnboardingQuestionType::SingleChoice, $ageQuestion->type);
        $this->assertSame(0, $ageQuestion->step_id);
        $this->assertCount(8, $ageQuestion->choices);
        $this->assertSame(
            ['1', '2', '3', '4', '5', '6', '7', '8'],
            $ageQuestion->choices->sortBy('order')->pluck('value')->values()->all(),
        );
        $this->assertSame('1 year', $ageQuestion->choices->firstWhere('value', '1')?->label);
        $this->assertSame('8+ years', $ageQuestion->choices->firstWhere('value', '8')?->label);

        $assessmentQuestions = OnboardingQuestion::query()
            ->where('step_id', '>', 0)
            ->with('choices')
            ->orderBy('step_id')
            ->orderBy('order')
            ->get();

        foreach ($assessmentQuestions as $question) {
            $this->assertSame(OnboardingQuestionType::SingleChoice, $question->type);
        }

        $this->assertSame([1, 1, 1, 1, 1, 1, 1], OnboardingQuestion::query()
            ->where('step_id', '>', 0)
            ->selectRaw('step_id, count(*) as count')
            ->groupBy('step_id')
            ->orderBy('step_id')
            ->pluck('count')
            ->all());

        $firstAssessmentQuestion = $assessmentQuestions->first();

        $this->assertSame('When your child plays with a phone or tablet, what usually happens?', $firstAssessmentQuestion->question);
        $this->assertSame('How they touch the screen', $firstAssessmentQuestion->title);
        $this->assertSame(1, $firstAssessmentQuestion->step_id);

        $choiceValues = $firstAssessmentQuestion->choices->sortBy('order')->pluck('value')->values()->all();

        $this->assertSame(['0', '1', '2', '3'], $choiceValues);

        $attentionQuestion = $assessmentQuestions->firstWhere('profile_key', 'attention');
        $matchingQuestion = $assessmentQuestions->firstWhere('profile_key', 'matching');
        $sensoryQuestion = $assessmentQuestions->firstWhere('profile_key', 'sensory-sensitivity');

        $this->assertNotNull($attentionQuestion);
        $this->assertNotNull($matchingQuestion);
        $this->assertNotNull($sensoryQuestion);
        $this->assertCount(5, $attentionQuestion->choices);
        $this->assertCount(5, $matchingQuestion->choices);
        $this->assertCount(3, $sensoryQuestion->choices);
        $this->assertFalse($sensoryQuestion->affects_scoring);
        $this->assertSame('attention', $matchingQuestion->visibility_rule['depends_on_profile_key']);
        $this->assertSame(['0'], $matchingQuestion->visibility_rule['hide_when_choice_values']);

        $notSureChoice = $attentionQuestion->choices->firstWhere('value', 'not_sure');

        $this->assertNotNull($notSureChoice);
        $this->assertTrue($notSureChoice->is_provisional);
    }
}
