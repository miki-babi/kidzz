<?php

namespace Database\Seeders;

use App\Enums\OnboardingQuestionType;
use App\Models\OnboardingQuestion;
use App\Models\OnboardingQuestionChoice;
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
        $this->seedSectionACommunication();
        $this->seedSectionBSensoryProcessing();
        $this->seedSectionCFineMotor();
        $this->seedSectionDCognitiveRoutines();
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
        ]);

        $genderQuestion = OnboardingQuestion::query()->create([
            'step_id' => 0,
            'question' => 'Gender',
            'type' => OnboardingQuestionType::SingleChoice,
            'is_required' => true,
            'order' => 1,
            'profile_key' => 'gender',
        ]);

        $genderQuestion->choices()->createMany([
            ['label' => 'Male', 'value' => 'male', 'order' => 0],
            ['label' => 'Female', 'value' => 'female', 'order' => 1],
        ]);
    }

    private function seedSectionACommunication(): void
    {
        $this->seedSection(stepId: 1, questions: [
            [
                'question' => 'How does your child primarily communicate at home?',
                'choices' => [
                    ['label' => 'Non-verbal (e.g; pulling hands, crying, gesturing without words or signs).', 'value' => 'non_verbal'],
                    ['label' => 'Symbolic (e.g; using single words, basic sign language, or an AAC icon app).', 'value' => 'symbolic'],
                    ['label' => 'Functional phrase speech (e.g; speaking in sentences of 3 or more words consistently).', 'value' => 'functional_phrase_speech'],
                ],
            ],
            [
                'question' => 'When you point at an object across the room and say "Look!" How does your child respond?',
                'choices' => [
                    ['label' => 'Do not look at the object; may look at your hand or ignore the prompt entirely.', 'value' => 'no_look'],
                    ['label' => 'Looks toward the object but loses attention within a few seconds.', 'value' => 'brief_look'],
                    ['label' => 'Successfully looks at the target object and shares attention with you.', 'value' => 'shared_attention'],
                ],
            ],
            [
                'question' => 'How effectively does your child follow a simple, single-step verbal request? (e.g; "Give me the ball" or "Come here")',
                'choices' => [
                    ['label' => 'Rarely or never follows the instruction without a physical guidance prompt.', 'value' => 'rarely_follows'],
                    ['label' => 'Follows the instruction sometimes, or only if accompanied by heavy hand gestures.', 'value' => 'sometimes_follows'],
                    ['label' => 'Consistently follows the instruction easily using spoken words alone.', 'value' => 'consistently_follows'],
                ],
            ],
        ]);
    }

    private function seedSectionBSensoryProcessing(): void
    {
        $this->seedSection(stepId: 2, questions: [
            [
                'question' => 'How does your child react to unexpected background sounds? (e.g; blenders, Hair Clippers, hair dryers)',
                'choices' => [
                    ['label' => 'Severe distress (covers ears, screams, or runs away instantly)', 'value' => 'severe_distress'],
                    ['label' => 'Mild distress or clear discomfort, but can be redirected or calmed quick', 'value' => 'mild_distress'],
                    ['label' => 'Neutral response, ignores the sound or shows typical curiosity.', 'value' => 'neutral_response'],
                ],
            ],
            [
                'question' => 'When an interactive digital screen displays bright, high-contrast moving images, how does your child typically interact?',
                'choices' => [
                    ['label' => 'Fixates intensely on background details, corners, or specific repetitive movements rather than the main action.', 'value' => 'fixates_periphery'],
                    ['label' => 'Follows the main action but is easily distracted by any peripheral visual element.', 'value' => 'easily_distracted'],
                    ['label' => 'Naturally tracks the primary focal point of the scene accurately.', 'value' => 'tracks_focal_point'],
                ],
            ],
        ]);
    }

    private function seedSectionCFineMotor(): void
    {
        $this->seedSection(stepId: 3, questions: [
            [
                'question' => 'What is your child\'s current capability when handling a smartphone or tablet screen?',
                'choices' => [
                    ['label' => 'Presses with their whole palm or repeatedly pounds the screen rapidly without targeting specific icons.', 'value' => 'whole_palm_press'],
                    ['label' => 'Understands isolating a single index finger to tap, but struggles heavily with steady "drag-and-drop" holding actions.', 'value' => 'tap_struggles_drag'],
                    ['label' => 'Demonstrates stable fine-motor precision; taps, swipes, and drags icons smoothly.', 'value' => 'precise_touch'],
                ],
            ],
            [
                'question' => 'How does your child typically react when they press an incorrect button in an app or a game?',
                'choices' => [
                    ['label' => 'Immediate frustration or a meltdown; or they repeatedly tap the wrong item because they like the error sound/animation loop.', 'value' => 'frustration_or_loop'],
                    ['label' => 'Becomes noticeably confused or disengaged, requiring an adult to manually reset or prompt them.', 'value' => 'confused_disengaged'],
                    ['label' => 'Naturally pauses, shifts attention, and tries an alternative choice independently.', 'value' => 'pauses_and_retries'],
                ],
            ],
        ]);
    }

    private function seedSectionDCognitiveRoutines(): void
    {
        $this->seedSection(stepId: 4, questions: [
            [
                'question' => 'How does your child manage minor changes in their expected daily routines? (e.g., taking a new route home, an unexpected visitor)',
                'choices' => [
                    ['label' => 'Extreme rigid distress; experiences a severe behavioral meltdown that is difficult to de-escalate.', 'value' => 'severe_meltdown'],
                    ['label' => 'Expresses verbal or physical resistance but can adapt if primed with visual supports or timers.', 'value' => 'resists_with_support'],
                    ['label' => 'Adapts smoothly with minimal to no behavioral friction.', 'value' => 'adapts_smoothly'],
                ],
            ],
            [
                'question' => 'When looking at a dynamic, illustrated cartoon image of an emotional face (e.g., a character crying or frowning), can your child identify how they feel?',
                'choices' => [
                    ['label' => 'No, they do not recognize the emotional meaning behind expressions at all.', 'value' => 'no_recognition'],
                    ['label' => 'Inconsistently; they can identify extreme emotions (e.g., very happy) but miss subtle variations (e.g., sad or angry).', 'value' => 'inconsistent_recognition'],
                    ['label' => 'Yes, they decode simple primary emotional expressions accurately.', 'value' => 'accurate_recognition'],
                ],
            ],
            [
                'question' => 'Which statement best describes your child\'s capability to complete multi-step daily self-care tasks independently? (e.g., washing hands)',
                'choices' => [
                    ['label' => 'Requires continuous physical hand-over-hand assistance for almost every single step.', 'value' => 'hand_over_hand'],
                    ['label' => 'Can execute individual parts of the task but requires step-by-step visual schedules or continuous verbal prompting to finish the sequence.', 'value' => 'needs_prompting'],
                    ['label' => 'Completes the entire sequence from start to finish fully independently.', 'value' => 'fully_independent'],
                ],
            ],
        ]);
    }

    /**
     * @param  list<array{question: string, choices: list<array{label: string, value: string}>}>  $questions
     */
    private function seedSection(int $stepId, array $questions): void
    {
        foreach ($questions as $order => $questionData) {
            $question = $this->createQuestion(
                stepId: $stepId,
                order: $order + 1,
                question: $questionData['question'],
                type: OnboardingQuestionType::SingleChoice,
            );

            foreach ($questionData['choices'] as $choiceOrder => $choiceData) {
                $this->createChoice(
                    $question,
                    $choiceData['label'],
                    $choiceData['value'],
                    $choiceOrder,
                );
            }
        }
    }

    private function createQuestion(
        int $stepId,
        int $order,
        string $question,
        OnboardingQuestionType $type,
        bool $isRequired = true,
    ): OnboardingQuestion {
        return OnboardingQuestion::query()->create([
            'step_id' => $stepId,
            'question' => $question,
            'type' => $type,
            'is_required' => $isRequired,
            'order' => $order,
        ]);
    }

    private function createChoice(
        OnboardingQuestion $question,
        string $label,
        string $value,
        int $order,
    ): OnboardingQuestionChoice {
        return $question->choices()->create([
            'label' => $label,
            'value' => $value,
            'order' => $order,
        ]);
    }
}
