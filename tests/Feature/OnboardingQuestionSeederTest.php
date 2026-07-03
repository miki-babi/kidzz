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

        $this->assertSame(10, OnboardingQuestion::query()->count());
        $this->assertSame(0, OnboardingChoiceScore::query()->count());

        $questions = OnboardingQuestion::query()
            ->with('choices')
            ->orderBy('step_id')
            ->orderBy('order')
            ->get();

        foreach ($questions as $question) {
            $this->assertSame(OnboardingQuestionType::SingleChoice, $question->type);
            $this->assertCount(3, $question->choices);
        }

        $this->assertSame([3, 2, 2, 3], OnboardingQuestion::query()
            ->selectRaw('step_id, count(*) as count')
            ->groupBy('step_id')
            ->orderBy('step_id')
            ->pluck('count')
            ->all());

        $firstQuestion = $questions->first();

        $this->assertSame('How does your child primarily communicate at home?', $firstQuestion->question);
        $this->assertSame(1, $firstQuestion->step_id);

        $choiceValues = $firstQuestion->choices->sortBy('order')->pluck('value')->values()->all();

        $this->assertSame(['non_verbal', 'symbolic', 'functional_phrase_speech'], $choiceValues);
    }
}
