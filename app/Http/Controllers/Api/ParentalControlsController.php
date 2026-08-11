<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateParentalControlRequest;
use App\Services\ParentalControlService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ParentalControlsController extends Controller
{
    public function __construct(
        private ParentalControlService $parentalControlService,
    ) {}

    public function show(Request $request): JsonResponse
    {
        $user = $request->user();
        $controls = $this->parentalControlService->defaultsFor($user);
        $status = $this->parentalControlService->statusFor($user);
        $windows = $controls->normalizedScheduleWindows();

        if ($windows === []) {
            $windows = ParentalControlService::DEFAULT_SCHEDULE_WINDOWS;
        }

        return response()->json([
            'controls' => [
                'schedule_enabled' => $controls->schedule_enabled,
                'schedule_windows' => $windows,
                'daily_limit_enabled' => $controls->daily_limit_enabled,
                'daily_limit_minutes' => $controls->daily_limit_minutes ?? 30,
                'timezone' => $controls->timezone ?: 'Africa/Addis_Ababa',
            ],
            'play_access' => $status,
            'child_name' => $user->userProfile()->value('child_name'),
        ]);
    }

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
        ]);
    }
}
