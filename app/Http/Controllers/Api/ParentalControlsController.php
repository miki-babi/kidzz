<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateParentalControlRequest;
use App\Http\Resources\Api\V1\ParentalControlsResource;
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
        return ParentalControlsResource::make(
            $this->parentalControlService->payloadFor($request->user()),
        )->response();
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

        return ParentalControlsResource::make(
            $this->parentalControlService->payloadFor($user),
        )->response();
    }
}
