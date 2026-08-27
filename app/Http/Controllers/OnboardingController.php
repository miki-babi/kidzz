<?php

namespace App\Http\Controllers;

use App\Actions\Onboarding\CompleteOnboarding;
use App\Http\Requests\StoreOnboardingRequest;
use App\Support\OnboardingWizardPayload;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class OnboardingController extends Controller
{
    public function __construct(
        private CompleteOnboarding $completeOnboarding,
    ) {}

    public function show(): Response|RedirectResponse
    {
        $user = Auth::user();

        if ($user?->onboarded) {
            return redirect()->route('dashboard');
        }

        return Inertia::render('onboarding', OnboardingWizardPayload::toArray());
    }

    public function store(StoreOnboardingRequest $request): RedirectResponse
    {
        $user = $request->user();

        if ($user->onboarded) {
            return redirect()->route('dashboard');
        }

        $this->completeOnboarding->handle($user, $request->validated());

        return redirect()->route('dashboard')->with('success', 'Profile completed successfully!');
    }
}
