<?php

namespace App\Actions\Admin;

use App\Models\OnboardingQuestion;
use App\Models\OnboardingQuestionChoice;

/**
 * Syncs nested choices + skill scores for an onboarding question by id
 * diffing. `default_choice_index` is remapped to the persisted choice id
 * after the sync — so the default can be picked even while creating.
 */
class SyncOnboardingQuestionChoices
{
    /**
     * @param  list<array<string, mixed>>  $choices
     */
    public function handle(OnboardingQuestion $question, array $choices, ?int $defaultChoiceIndex): void
    {
        $keptChoiceIds = [];
        $defaultChoiceId = null;

        foreach ($choices as $index => $choiceData) {
            $scores = is_array($choiceData['choice_scores'] ?? null) ? array_values($choiceData['choice_scores']) : [];

            $attributes = [
                'label' => $choiceData['label'],
                'value' => $choiceData['value'],
                'order' => (int) ($choiceData['order'] ?? $index),
            ];

            $choiceId = $choiceData['id'] ?? null;

            if (is_numeric($choiceId)) {
                $choice = $question->choices()->whereKey((int) $choiceId)->first();

                if ($choice === null) {
                    continue;
                }

                $choice->update($attributes);
            } else {
                $choice = $question->choices()->create($attributes);
            }

            $keptChoiceIds[] = $choice->id;

            if ($defaultChoiceIndex !== null && $index === $defaultChoiceIndex) {
                $defaultChoiceId = $choice->id;
            }

            $this->syncChoiceScores($choice, $scores);
        }

        $question->choices()->whereNotIn('id', $keptChoiceIds)->delete();

        if ($question->default_choice_id !== $defaultChoiceId) {
            $question->update(['default_choice_id' => $defaultChoiceId]);
        }
    }

    /**
     * @param  list<array<string, mixed>>  $scores
     */
    private function syncChoiceScores(OnboardingQuestionChoice $choice, array $scores): void
    {
        $keptSkillIds = [];

        foreach ($scores as $scoreData) {
            $skillId = $scoreData['skill_id'] ?? null;

            if (! is_numeric($skillId)) {
                continue;
            }

            $choice->choiceScores()->updateOrCreate(
                ['skill_id' => (int) $skillId],
                ['score' => (int) ($scoreData['score'] ?? 0)],
            );

            $keptSkillIds[] = (int) $skillId;
        }

        $choice->choiceScores()->whereNotIn('skill_id', $keptSkillIds)->delete();
    }
}
