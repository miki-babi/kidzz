<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateParentalControlRequest;
use App\Services\ParentalControlService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ParentalControlsController extends Controller
{
    public function __construct(
        private ParentalControlService $parentalControlService,
    ) {}

    public function edit(): Response
    {
        $user = request()->user();
        $controls = $this->parentalControlService->defaultsFor($user);
        $status = $this->parentalControlService->statusFor($user);
        $windows = $controls->normalizedScheduleWindows();

        if ($windows === []) {
            $windows = ParentalControlService::DEFAULT_SCHEDULE_WINDOWS;
        }

        return Inertia::render('parents/controls', [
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

    public function update(UpdateParentalControlRequest $request): RedirectResponse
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

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Parental controls saved.',
        ]);

        return to_route('parents.controls.edit');
    }
}
