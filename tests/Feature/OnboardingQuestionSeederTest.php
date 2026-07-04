<?php

namespace Tests\Feature;

use App\Enums\OnboardingQuestionType;
use App\Models\OnboardingChoiceScore;
use App\Models\OnboardingQuestion;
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

        $this->assertSame(12, OnboardingQuestion::query()->count());
        $this->assertSame(0, OnboardingChoiceScore::query()->count());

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

        $assessmentQuestions = OnboardingQuestion::query()
            ->where('step_id', '>', 0)
            ->with('choices')
            ->orderBy('step_id')
            ->orderBy('order')
            ->get();

        foreach ($assessmentQuestions as $question) {
            $this->assertSame(OnboardingQuestionType::SingleChoice, $question->type);
            $this->assertCount(3, $question->choices);
        }

        $this->assertSame([3, 2, 2, 3], OnboardingQuestion::query()
            ->where('step_id', '>', 0)
            ->selectRaw('step_id, count(*) as count')
            ->groupBy('step_id')
            ->orderBy('step_id')
            ->pluck('count')
            ->all());

        $firstAssessmentQuestion = $assessmentQuestions->first();

        $this->assertSame('How does your child primarily communicate at home?', $firstAssessmentQuestion->question);
        $this->assertSame(1, $firstAssessmentQuestion->step_id);

        $choiceValues = $firstAssessmentQuestion->choices->sortBy('order')->pluck('value')->values()->all();

        $this->assertSame(['non_verbal', 'symbolic', 'functional_phrase_speech'], $choiceValues);
    }
}
