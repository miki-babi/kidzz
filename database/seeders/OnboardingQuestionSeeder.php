<?php

namespace Database\Seeders;

use App\Enums\OnboardingQuestionType;
use App\Models\OnboardingChoiceScore;
use App\Models\OnboardingQuestion;
use App\Models\OnboardingQuestionChoice;
use App\Models\Skill;
use Illuminate\Database\Seeder;

class OnboardingQuestionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        OnboardingQuestion::query()->delete();

        $this->seedProfileQuestion();
        $this->seedDomainQuestions();
    }

    private function seedProfileQuestion(): void
    {
        OnboardingQuestion::query()->create([
            'step_id' => 0,
            'question' => 'What is your child\'s name?',
            'type' => OnboardingQuestionType::Text,
            'is_required' => true,
            'order' => 0,
            'profile_key' => 'child_name',
            'affects_scoring' => false,
        ]);

        $genderQuestion = OnboardingQuestion::query()->create([
            'step_id' => 0,
            'question' => 'Gender',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 1,
            'profile_key' => 'gender',
            'affects_scoring' => false,
        ]);

        $genderQuestion->choices()->createMany([
            ['label' => 'Male', 'value' => 'male', 'order' => 0],
            ['label' => 'Female', 'value' => 'female', 'order' => 1],
        ]);

        $ageQuestion = OnboardingQuestion::query()->create([
            'step_id' => 0,
            'question' => 'Age',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 2,
            'profile_key' => 'age',
            'affects_scoring' => false,
        ]);

        $ageChoices = [];

        for ($age = 1; $age <= 8; $age++) {
            $ageChoices[] = [
                'label' => $age === 1 ? '1 year' : ($age === 8 ? '8+ years' : "{$age} years"),
                'value' => (string) $age,
                'order' => $age - 1,
            ];
        }

        $ageQuestion->choices()->createMany($ageChoices);
    }

    private function seedDomainQuestions(): void
    {
        foreach ($this->domainQuestions() as $stepId => $questionData) {
            $question = $this->createQuestion(
                stepId: $stepId,
                order: 1,
                question: $questionData['question'],
                type: OnboardingQuestionType::SingleChoice,
                title: $questionData['title'],
                domain: $questionData['domain'],
                profileKey: $questionData['profile_key'],
                affectsScoring: $questionData['affects_scoring'],
                visibilityRule: $questionData['visibility_rule'] ?? null,
            );

            foreach ($questionData['choices'] as $choiceOrder => $choiceData) {
                $choice = $this->createChoice(
                    $question,
                    $choiceData['label'],
                    $choiceData['value'],
                    $choiceOrder,
                    $choiceData['is_provisional'] ?? false,
                );

                if (! $questionData['affects_scoring']) {
                    continue;
                }

                $this->createChoiceScore(
                    $choice,
                    $questionData['profile_key'],
                    (int) $choiceData['score'],
                );
            }
        }
    }

    /**
     * @return array<int, array{
     *     title: string,
     *     question: string,
     *     domain: string,
     *     profile_key: string,
     *     affects_scoring: bool,
     *     visibility_rule?: array<string, mixed>,
     *     choices: list<array{label: string, value: string, score?: int, is_provisional?: bool}>
     * }>
     */
    private function domainQuestions(): array
    {
        return [
            1 => [
                'title' => 'How they touch the screen',
                'question' => 'When your child plays with a phone or tablet, what usually happens?',
                'domain' => 'Digital Interaction',
                'profile_key' => 'digital-interaction',
                'affects_scoring' => true,
                'choices' => [
                    ['label' => 'Not really tapping on purpose yet', 'value' => '0', 'score' => 0],
                    ['label' => 'Taps/pounds, not aiming at anything specific', 'value' => '1', 'score' => 1],
                    ['label' => 'Taps a specific spot with one finger, dragging is tricky', 'value' => '2', 'score' => 2],
                    ['label' => 'Taps, drags, and swipes smoothly at what they aim for', 'value' => '3', 'score' => 3],
                ],
            ],
            2 => [
                'title' => 'Following your lead',
                'question' => 'If you point across the room and say "Look!", what does your child usually do?',
                'domain' => 'Attention',
                'profile_key' => 'attention',
                'affects_scoring' => true,
                'choices' => $this->withNotSure([
                    ['label' => 'Does not look toward it', 'value' => '0', 'score' => 0],
                    ['label' => 'Glances over, attention drifts quickly', 'value' => '1', 'score' => 1],
                    ['label' => 'Looks and stays with it a bit, may need a reminder', 'value' => '2', 'score' => 2],
                    ['label' => 'Looks right away and stays engaged with you', 'value' => '3', 'score' => 3],
                ]),
            ],
            3 => [
                'title' => 'How they tell you what they want',
                'question' => 'How does your child usually let you know what they want, in any way that works for them?',
                'domain' => 'Communication',
                'profile_key' => 'communication',
                'affects_scoring' => true,
                'choices' => $this->withNotSure([
                    ['label' => 'Hard to tell, mostly fussing or crying', 'value' => '0', 'score' => 0],
                    ['label' => 'Shows or pulls me toward it, no consistent signal', 'value' => '1', 'score' => 1],
                    ['label' => 'Uses a consistent gesture, sign, picture/AAC, or word', 'value' => '2', 'score' => 2],
                    ['label' => 'Combines words/signs/AAC into short phrases', 'value' => '3', 'score' => 3],
                ]),
            ],
            4 => [
                'title' => 'Following simple directions',
                'question' => 'If you say something like "Bring me the cup," what usually happens?',
                'domain' => 'Instruction Following',
                'profile_key' => 'instruction-following',
                'affects_scoring' => true,
                'choices' => $this->withNotSure([
                    ['label' => 'Does not respond without physical guidance', 'value' => '0', 'score' => 0],
                    ['label' => 'Follows along with gestures/demonstration, not words alone', 'value' => '1', 'score' => 1],
                    ['label' => 'Follows a one-step spoken request on their own', 'value' => '2', 'score' => 2],
                    ['label' => 'Follows a two-step request', 'value' => '3', 'score' => 3],
                ]),
            ],
            5 => [
                'title' => 'Finding the right one',
                'question' => 'Show two objects/pictures (e.g., a ball and a shoe) and ask them to find the ball. What happens?',
                'domain' => 'Cognitive / Matching',
                'profile_key' => 'matching',
                'affects_scoring' => true,
                'visibility_rule' => [
                    'depends_on_profile_key' => 'attention',
                    'hide_when_choice_values' => ['0'],
                    'auto_apply' => [
                        'profile_key' => 'matching',
                        'score' => 0,
                        'confidence' => 'high',
                    ],
                ],
                'choices' => $this->withNotSure([
                    ['label' => 'Does not search or pick either one', 'value' => '0', 'score' => 0],
                    ['label' => 'Picks something, not consistently correct', 'value' => '1', 'score' => 1],
                    ['label' => 'Finds it correctly with a little pointing/help', 'value' => '2', 'score' => 2],
                    ['label' => 'Finds it correctly right away, on their own', 'value' => '3', 'score' => 3],
                ]),
            ],
            6 => [
                'title' => 'When something does not go as planned',
                'question' => 'What happens when they tap the wrong thing, or a game does not do what they expected?',
                'domain' => 'Flexibility / Regulation',
                'profile_key' => 'flexibility-regulation',
                'affects_scoring' => true,
                'choices' => $this->withNotSure([
                    ['label' => 'Big upset/meltdown, or repeats the wrong action for the reaction', 'value' => '0', 'score' => 0],
                    ['label' => 'Gets confused/upset, needs an adult to reset it', 'value' => '1', 'score' => 1],
                    ['label' => 'Pauses, seems annoyed, but tries again if encouraged', 'value' => '2', 'score' => 2],
                    ['label' => 'Tries something else on their own, no real upset', 'value' => '3', 'score' => 3],
                ]),
            ],
            7 => [
                'title' => 'Sounds and sights',
                'question' => 'How does your child react to sudden sounds, like a blender or hair dryer?',
                'domain' => 'Sensory Sensitivity',
                'profile_key' => 'sensory-sensitivity',
                'affects_scoring' => false,
                'choices' => [
                    ['label' => 'Very upset, covers ears, cries, or runs off', 'value' => 'high'],
                    ['label' => 'Uncomfortable, calms quickly if reassured', 'value' => 'medium'],
                    ['label' => 'Notices but is not really bothered', 'value' => 'low'],
                ],
            ],
        ];
    }

    /**
     * @param  list<array{label: string, value: string, score: int}>  $choices
     * @return list<array{label: string, value: string, score: int, is_provisional?: bool}>
     */
    private function withNotSure(array $choices): array
    {
        $choices[] = [
            'label' => 'I have not seen this / Not sure',
            'value' => 'not_sure',
            'score' => 1,
            'is_provisional' => true,
        ];

        return $choices;
    }

    private function createQuestion(
        int $stepId,
        int $order,
        string $question,
        OnboardingQuestionType $type,
        ?string $title = null,
        ?string $domain = null,
        bool $isRequired = true,
        ?string $profileKey = null,
        ?array $visibilityRule = null,
        bool $affectsScoring = true,
    ): OnboardingQuestion {
        return OnboardingQuestion::query()->create([
            'step_id' => $stepId,
            'title' => $title,
            'question' => $question,
            'type' => $type,
            'domain' => $domain,
            'is_required' => $isRequired,
            'order' => $order,
            'profile_key' => $profileKey,
            'visibility_rule' => $visibilityRule,
            'affects_scoring' => $affectsScoring,
        ]);
    }

    private function createChoice(
        OnboardingQuestion $question,
        string $label,
        string $value,
        int $order,
        bool $isProvisional = false,
    ): OnboardingQuestionChoice {
        return $question->choices()->create([
            'label' => $label,
            'value' => $value,
            'order' => $order,
            'is_provisional' => $isProvisional,
        ]);
    }

    private function createChoiceScore(OnboardingQuestionChoice $choice, string $skillSlug, int $score): void
    {
        $skillId = Skill::query()
            ->where('slug', $skillSlug)
            ->where('is_scored', true)
            ->value('id');

        if ($skillId === null) {
            return;
        }

        OnboardingChoiceScore::query()->create([
            'choice_id' => $choice->id,
            'skill_id' => $skillId,
            'score' => $score,
        ]);
    }
}
