<?php

namespace App\Http\Controllers\Api;

use App\Actions\Onboarding\CompleteOnboarding;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOnboardingRequest;
use App\Models\User;
use App\Support\OnboardingWizardPayload;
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
            return response()->json([
                'message' => 'Onboarding already completed.',
                'user' => $this->userPayload($user),
            ], 409);
        }

        return response()->json(OnboardingWizardPayload::toArray());
    }

    public function store(StoreOnboardingRequest $request): JsonResponse
    {
        $user = $request->user();

        if ($user->onboarded) {
            return response()->json([
                'message' => 'Onboarding already completed.',
                'user' => $this->userPayload($user),
            ], 409);
        }

        $this->completeOnboarding->handle($user, $request->validated());
        $user->refresh();

        return response()->json([
            'message' => 'Profile completed successfully.',
            'user' => $this->userPayload($user),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function userPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'google_id' => $user->google_id,
            'email_verified_at' => $user->email_verified_at?->toIso8601String(),
            'onboarded' => (bool) $user->onboarded,
            'is_admin' => (bool) $user->is_admin,
            'created_at' => $user->created_at?->toIso8601String(),
            'updated_at' => $user->updated_at?->toIso8601String(),
        ];
    }
}
