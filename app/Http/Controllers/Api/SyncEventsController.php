<?php

namespace App\Http\Controllers\Api;

use App\Actions\Sync\ApplySyncEvent;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreSyncEventsRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;

class SyncEventsController extends Controller
{
    public function __construct(
        private ApplySyncEvent $applySyncEvent,
    ) {}

    public function store(StoreSyncEventsRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $events = collect($request->validated('events'))
            ->map(fn (array $event): array => [
                ...$event,
                'occurred_at' => Carbon::parse($event['occurred_at']),
            ])
            ->sortBy('occurred_at')
            ->values();

        $results = [];

        foreach ($events as $event) {
            $outcome = $this->applySyncEvent->handle(
                $user,
                $event['client_event_id'],
                $event['type'],
                $event['payload'],
                $event['occurred_at'],
            );

            $results[] = [
                'client_event_id' => $event['client_event_id'],
                'status' => $outcome['status'],
                'message' => $outcome['message'] ?? null,
            ];
        }

        return response()->json([
            'results' => $results,
        ]);
    }
}
