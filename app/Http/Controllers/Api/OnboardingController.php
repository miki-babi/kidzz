<?php

namespace App\Http\Controllers\Api;

use App\Actions\Onboarding\CompleteOnboarding;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOnboardingRequest;
use App\Http\Resources\Api\V1\OnboardingCompletedResource;
use App\Http\Resources\Api\V1\OnboardingWizardResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OnboardingController extends Controller
{
    public function __construct(
        private CompleteOnboarding $completeOnboarding,
    ) {}

    public function show(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user?->onboarded) {
            return OnboardingCompletedResource::make([
                'message' => 'Onboarding already completed.',
                'user' => $user,
            ])->response()->setStatusCode(409);
        }

        return OnboardingWizardResource::make(null)->response();
    }

    public function store(StoreOnboardingRequest $request): JsonResponse
    {
        $user = $request->user();

        if ($user->onboarded) {
            return OnboardingCompletedResource::make([
                'message' => 'Onboarding already completed.',
                'user' => $user,
            ])->response()->setStatusCode(409);
        }

        $this->completeOnboarding->handle($user, $request->validated());
        $user->refresh();

        return OnboardingCompletedResource::make([
            'message' => 'Profile completed successfully.',
            'user' => $user,
        ])->response();
    }
}
