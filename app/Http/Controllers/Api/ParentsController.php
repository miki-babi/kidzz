<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateParentalControlRequest;
use App\Models\User;
use App\Services\ParentalControlService;
use App\Services\PlayerProgressService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ParentsController extends Controller
{
    public function __construct(
        private PlayerProgressService $playerProgressService,
        private ParentalControlService $parentalControlService,
    ) {}

    public function overview(): JsonResponse
    {
        $user = request()->user();

        return response()->json($this->playerProgressService->forUser($user));
    }

    /**
     * Return the parental controls plus current play-access status.
     */
    public function controls(Request $request): JsonResponse
    {
        return response()->json($this->controlsPayload($request->user()));
    }

    /**
     * Persist the parental controls for the authenticated user.
     */
    public function update(UpdateParentalControlRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        $windows = [];

        if ($validated['schedule_enabled']) {
            foreach ($validated['schedule_windows'] as $window) {
                $windows[] = [
                    'start' => $window['start'],
                    'end' => $window['end'],
                ];
            }
        }

        $user->parentalControl()->updateOrCreate(
            ['user_id' => $user->id],
            [
                'schedule_enabled' => $validated['schedule_enabled'],
                'schedule_windows' => $windows,
                'daily_limit_enabled' => $validated['daily_limit_enabled'],
                'daily_limit_minutes' => $validated['daily_limit_enabled']
                    ? $validated['daily_limit_minutes']
                    : null,
                'timezone' => $validated['timezone'],
            ],
        );

        return response()->json([
            'message' => 'Parental controls saved.',
            'controls' => $this->controlsPayload($user),
        ]);
    }

    /**
     * Return the current play-access status for the kid dashboard.
     */
    public function playAccess(Request $request): JsonResponse
    {
        return response()->json(
            $this->parentalControlService->statusFor($request->user()),
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function controlsPayload(User $user): array
    {
        $controls = $this->parentalControlService->defaultsFor($user);
        $windows = $controls->normalizedScheduleWindows();

        if ($windows === []) {
            $windows = ParentalControlService::DEFAULT_SCHEDULE_WINDOWS;
        }

        return [
            'id' => $controls->id,
            'user_id' => $user->id,
            'schedule_enabled' => $controls->schedule_enabled,
            'schedule_windows' => $windows,
            'daily_limit_enabled' => $controls->daily_limit_enabled,
            'daily_limit_minutes' => $controls->daily_limit_minutes ?? 30,
            'timezone' => $controls->timezone ?: 'Africa/Addis_Ababa',
            'play_access' => $this->parentalControlService->statusFor($user),
            'child_name' => $user->userProfile()->value('child_name'),
        ];
    }
}
