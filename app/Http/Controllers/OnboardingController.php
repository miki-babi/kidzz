<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreOnboardingRequest;
use App\Http\Resources\OnboardingStepResource;
use App\Models\OnboardingQuestion;
use App\Services\OnboardingCompletionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class OnboardingController extends Controller
{
    public function __construct(
        private OnboardingCompletionService $onboardingCompletionService,
    ) {}

    public function show(): Response|RedirectResponse
    {
        $user = Auth::user();

        if ($user?->onboarded) {
            return redirect()->route('dashboard');
        }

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

        return Inertia::render('onboarding', [
            'steps' => OnboardingStepResource::collection($steps)->resolve(),
            'childNameQuestionId' => $childNameQuestionId,
            'genderQuestion' => $genderQuestion === null ? null : [
                'id' => $genderQuestion->id,
                'choices' => $genderQuestion->choices->map(fn ($choice) => [
                    'id' => $choice->id,
                    'value' => $choice->value,
                ])->values()->all(),
            ],
        ]);
    }

    public function store(StoreOnboardingRequest $request): RedirectResponse
    {
        $this->onboardingCompletionService->handle($request->user(), $request->validated('answers'));

        return redirect()->route('dashboard')->with('success', 'Profile completed successfully!');
    }
}
