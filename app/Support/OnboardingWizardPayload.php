<?php

namespace App\Support;

use App\Http\Resources\OnboardingStepResource;
use App\Models\OnboardingQuestion;

class OnboardingWizardPayload
{
    /**
     * @return array{
     *     steps: list<array<string, mixed>>,
     *     childNameQuestionId: int|null,
     *     genderQuestion: array{id: int, choices: list<array{id: int, value: string}>}|null,
     *     ageQuestion: array{id: int, choices: list<array{id: int, value: string, label: string}>}|null
     * }
     */
    public static function toArray(): array
    {
        $steps = OnboardingQuestion::query()
            ->where('step_id', '>', 0)
            ->with(['choices' => fn ($query) => $query->orderBy('order')])
            ->orderBy('step_id')
            ->orderBy('order')
            ->get()
            ->groupBy('step_id')
            ->map(fn ($questions, $stepId) => [
                'stepId' => (int) $stepId,
                'questions' => $questions->values(),
            ])
            ->values();

        $childNameQuestionId = OnboardingQuestion::query()
            ->where('profile_key', 'child_name')
            ->value('id');

        $genderQuestion = OnboardingQuestion::query()
            ->with(['choices' => fn ($query) => $query->orderBy('order')])
            ->where('profile_key', 'gender')
            ->first();

        $ageQuestion = OnboardingQuestion::query()
            ->with(['choices' => fn ($query) => $query->orderBy('order')])
            ->where('profile_key', 'age')
            ->first();

        return [
            'steps' => OnboardingStepResource::collection($steps)->resolve(),
            'childNameQuestionId' => $childNameQuestionId,
            'genderQuestion' => $genderQuestion === null ? null : [
                'id' => $genderQuestion->id,
                'choices' => $genderQuestion->choices->map(fn ($choice) => [
                    'id' => $choice->id,
                    'value' => $choice->value,
                ])->values()->all(),
            ],
            'ageQuestion' => $ageQuestion === null ? null : [
                'id' => $ageQuestion->id,
                'choices' => $ageQuestion->choices->map(fn ($choice) => [
                    'id' => $choice->id,
                    'value' => $choice->value,
                    'label' => $choice->label,
                ])->values()->all(),
            ],
        ];
    }
}
