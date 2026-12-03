<?php

namespace App\Http\Requests\Admin;

use App\Enums\OnboardingQuestionType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOnboardingQuestionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $types = collect(OnboardingQuestionType::cases())->map->value->all();

        return [
            'question' => ['required', 'string'],
            'step_id' => ['required', 'integer', 'min:0'],
            'type' => ['required', 'string', Rule::in($types)],
            'is_required' => ['boolean'],
            'order' => ['required', 'integer'],
            'placeholder' => ['nullable', 'string', 'max:255'],
            'profile_key' => ['nullable', 'string', 'max:255'],
            'default_choice_index' => ['nullable', 'integer', 'min:0'],
            'choices' => ['nullable', 'array'],
            'choices.*.id' => ['nullable', 'integer'],
            'choices.*.label' => ['required', 'string', 'max:255'],
            'choices.*.value' => ['required', 'string', 'max:255'],
            'choices.*.order' => ['nullable', 'integer'],
            'choices.*.choice_scores' => ['nullable', 'array'],
            'choices.*.choice_scores.*.skill_id' => ['required', 'integer', 'exists:skills,id'],
            'choices.*.choice_scores.*.score' => ['required', 'integer'],
        ];
    }
}
