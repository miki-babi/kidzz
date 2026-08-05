<?php

namespace App\Http\Requests;

use App\Enums\OnboardingQuestionType;
use App\Models\OnboardingQuestion;
use App\Models\OnboardingQuestionChoice;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreMobileOnboardingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'answers' => ['required', 'array'],
            'answers.*.question_id' => ['required', 'integer', Rule::exists('onboarding_questions', 'id')],
            'answers.*.choice_id' => ['nullable', 'integer', Rule::exists('onboarding_question_choices', 'id')],
            'answers.*.choice_ids' => ['nullable', 'array'],
            'answers.*.choice_ids.*' => ['integer', Rule::exists('onboarding_question_choices', 'id')],
            'answers.*.value' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $questions = OnboardingQuestion::query()
                ->with('choices')
                ->get()
                ->keyBy('id');

            foreach ($this->input('answers', []) as $index => $answer) {
                $question = $questions->get($answer['question_id'] ?? null);

                if ($question === null) {
                    continue;
                }

                $validChoiceIds = $question->choices
                    ->map(fn (OnboardingQuestionChoice $choice): int => $choice->id)
                    ->values()
                    ->all();

                match ($question->type) {
                    OnboardingQuestionType::SingleChoice => $this->validateSingleChoice($validator, $index, $answer, $validChoiceIds),
                    OnboardingQuestionType::MultiChoice => $this->validateMultiChoice($validator, $index, $answer, $validChoiceIds),
                    OnboardingQuestionType::Text, OnboardingQuestionType::Number => $this->validateValueAnswer($validator, $index, $answer),
                };
            }
        });
    }

    /**
     * @param  array<int, int>  $validChoiceIds
     * @param  array<string, mixed>  $answer
     */
    private function validateSingleChoice(Validator $validator, int $index, array $answer, array $validChoiceIds): void
    {
        if (! isset($answer['choice_id'])) {
            $validator->errors()->add("answers.{$index}.choice_id", 'A choice is required for this question.');

            return;
        }

        if (! in_array((int) $answer['choice_id'], $validChoiceIds, true)) {
            $validator->errors()->add("answers.{$index}.choice_id", 'The selected choice does not belong to this question.');
        }
    }

    /**
     * @param  array<int, int>  $validChoiceIds
     * @param  array<string, mixed>  $answer
     */
    private function validateMultiChoice(Validator $validator, int $index, array $answer, array $validChoiceIds): void
    {
        foreach ($answer['choice_ids'] ?? [] as $choiceIndex => $choiceId) {
            if (! in_array((int) $choiceId, $validChoiceIds, true)) {
                $validator->errors()->add(
                    "answers.{$index}.choice_ids.{$choiceIndex}",
                    'One or more selected choices do not belong to this question.',
                );
            }
        }
    }

    /**
     * @param  array<string, mixed>  $answer
     */
    private function validateValueAnswer(Validator $validator, int $index, array $answer): void
    {
        if (! filled($answer['value'] ?? null)) {
            $validator->errors()->add("answers.{$index}.value", 'A value is required for this question.');
        }
    }
}
