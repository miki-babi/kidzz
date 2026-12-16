<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SyncedEvent;
use App\Models\User;
use App\Services\ParentalControlService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SyncStateController extends Controller
{
    private const EVENTS_PAGE_LIMIT = 500;

    public function __construct(
        private ParentalControlService $parentalControlService,
    ) {}

    public function show(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $sinceEventId = max(0, $request->integer('since_event_id'));

        $eventsQuery = SyncedEvent::query()
            ->where('user_id', $user->id)
            ->where('id', '>', $sinceEventId)
            ->orderBy('id')
            ->limit(self::EVENTS_PAGE_LIMIT + 1);

        $rows = $eventsQuery->get();
        $hasMore = $rows->count() > self::EVENTS_PAGE_LIMIT;
        $events = $rows->take(self::EVENTS_PAGE_LIMIT);

        $hasActivePremium = $user->paymentTrackings()
            ->where('plan_type', 'premium')
            ->where('is_active', true)
            ->exists();

        $skillScores = $user->scores()
            ->with('skill:id,name,slug,max_score')
            ->get()
            ->map(fn ($score): array => [
                'skill_id' => $score->skill_id,
                'skill_slug' => $score->skill?->slug,
                'skill_name' => $score->skill?->name,
                'score' => $score->score,
                'max_score' => $score->skill?->max_score ?? 100,
            ])
            ->values()
            ->all();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->is_guest ? null : $user->email,
                'is_guest' => (bool) $user->is_guest,
                'onboarded' => (bool) $user->onboarded,
            ],
            'has_active_premium' => $hasActivePremium,
            'parental_controls' => $this->parentalControlService->payloadFor($user)['controls'],
            'skill_scores' => $skillScores,
            'events' => $events->map(fn (SyncedEvent $event): array => [
                'id' => $event->id,
                'client_event_id' => $event->client_event_id,
                'type' => $event->type,
                'payload' => $event->payload,
                'occurred_at' => $event->occurred_at?->toIso8601String(),
            ])->values()->all(),
            'events_cursor' => $events->last()?->id ?? $sinceEventId,
            'events_has_more' => $hasMore,
        ]);
    }
}
