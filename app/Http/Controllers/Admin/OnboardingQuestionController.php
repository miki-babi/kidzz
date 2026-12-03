<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Admin\SyncOnboardingQuestionChoices;
use App\Enums\OnboardingQuestionType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreOnboardingQuestionRequest;
use App\Http\Requests\Admin\UpdateOnboardingQuestionRequest;
use App\Models\OnboardingChoiceScore;
use App\Models\OnboardingQuestion;
use App\Models\OnboardingQuestionChoice;
use App\Models\Skill;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OnboardingQuestionController extends Controller
{
    public function index(Request $request): Response
    {
        $query = OnboardingQuestion::query()->withCount('choices');

        $search = trim((string) $request->input('q', ''));

        if ($search !== '') {
            $query->where('question', 'like', "%{$search}%");
        }

        $sort = (string) $request->input('sort', 'order');
        $direction = $request->input('direction') === 'desc' ? 'desc' : 'asc';
        $sortable = ['step_id', 'order', 'type', 'created_at', 'updated_at'];

        if (! in_array($sort, $sortable, true)) {
            $sort = 'order';
        }

        $questions = $query
            ->orderBy($sort, $direction)
            ->orderBy('order')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (OnboardingQuestion $question): array => [
                'id' => $question->id,
                'question' => $question->question,
                'step_id' => $question->step_id,
                'type' => $question->type?->value,
                'type_label' => $question->type?->label(),
                'is_required' => $question->is_required,
                'order' => $question->order,
                'choices_count' => $question->choices_count,
            ]);

        return Inertia::render('admin/onboarding-questions/index', [
            'questions' => $questions,
            'query' => [
                'q' => trim((string) $request->input('q', '')),
                'sort' => $sort,
                'direction' => $direction,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/onboarding-questions/form', [
            'question' => null,
            ...$this->formProps(),
        ]);
    }

    public function store(
        StoreOnboardingQuestionRequest $request,
        SyncOnboardingQuestionChoices $syncChoices,
    ): RedirectResponse {
        $validated = $request->validated();

        $question = OnboardingQuestion::query()->create([
            'question' => $validated['question'],
            'step_id' => $validated['step_id'],
            'type' => $validated['type'],
            'is_required' => (bool) ($validated['is_required'] ?? true),
            'order' => $validated['order'],
            'placeholder' => $validated['placeholder'] ?? null,
            'profile_key' => $validated['profile_key'] ?? null,
        ]);

        $syncChoices->handle(
            $question,
            $validated['choices'] ?? [],
            isset($validated['default_choice_index']) ? (int) $validated['default_choice_index'] : null,
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Question created.']);

        return redirect()->route('admin.onboarding-questions.edit', $question);
    }

    public function edit(OnboardingQuestion $onboardingQuestion): Response
    {
        $onboardingQuestion->load(['choices.choiceScores']);

        $choices = $onboardingQuestion->choices->values();
        $defaultChoiceIndex = null;

        if ($onboardingQuestion->default_choice_id !== null) {
            $found = $choices->search(fn ($choice): bool => $choice->id === $onboardingQuestion->default_choice_id);
            $defaultChoiceIndex = $found === false ? null : $found;
        }

        return Inertia::render('admin/onboarding-questions/form', [
            'question' => [
                'id' => $onboardingQuestion->id,
                'question' => $onboardingQuestion->question,
                'step_id' => $onboardingQuestion->step_id,
                'type' => $onboardingQuestion->type?->value,
                'is_required' => $onboardingQuestion->is_required,
                'order' => $onboardingQuestion->order,
                'placeholder' => $onboardingQuestion->placeholder,
                'profile_key' => $onboardingQuestion->profile_key,
                'default_choice_index' => $defaultChoiceIndex,
                'choices' => $choices->map(fn (OnboardingQuestionChoice $choice): array => [
                    'id' => $choice->id,
                    'label' => $choice->label,
                    'value' => $choice->value,
                    'order' => $choice->order,
                    'choice_scores' => $choice->choiceScores
                        ->map(fn (OnboardingChoiceScore $score): array => [
                            'skill_id' => $score->skill_id,
                            'score' => $score->score,
                        ])
                        ->values()
                        ->all(),
                ])->all(),
            ],
            ...$this->formProps(),
        ]);
    }

    public function update(
        UpdateOnboardingQuestionRequest $request,
        OnboardingQuestion $onboardingQuestion,
        SyncOnboardingQuestionChoices $syncChoices,
    ): RedirectResponse {
        $validated = $request->validated();

        $onboardingQuestion->update([
            'question' => $validated['question'],
            'step_id' => $validated['step_id'],
            'type' => $validated['type'],
            'is_required' => (bool) ($validated['is_required'] ?? true),
            'order' => $validated['order'],
            'placeholder' => $validated['placeholder'] ?? null,
            'profile_key' => $validated['profile_key'] ?? null,
        ]);

        $syncChoices->handle(
            $onboardingQuestion,
            $validated['choices'] ?? [],
            isset($validated['default_choice_index']) ? (int) $validated['default_choice_index'] : null,
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Question saved.']);

        return redirect()->route('admin.onboarding-questions.edit', $onboardingQuestion);
    }

    public function destroy(OnboardingQuestion $onboardingQuestion): RedirectResponse
    {
        $onboardingQuestion->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Question deleted.']);

        return redirect()->route('admin.onboarding-questions.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function formProps(): array
    {
        return [
            'types' => collect(OnboardingQuestionType::cases())
                ->map(fn (OnboardingQuestionType $type): array => [
                    'value' => $type->value,
                    'label' => $type->label(),
                ])
                ->all(),
            'skills' => Skill::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name'])
                ->map(fn (Skill $skill): array => [
                    'id' => $skill->id,
                    'name' => $skill->name,
                ])
                ->all(),
        ];
    }
}
