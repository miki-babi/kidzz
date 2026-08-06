<?php

namespace App\Http\Controllers\Api;

use App\Enums\GameQueueStatus;
use App\Http\Controllers\Controller;
use App\Models\Game;
use App\Models\User;
use App\Models\UserGameQueue;
use App\Services\ParentalControlService;
use App\Services\UserGameQueueService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __construct(
        private UserGameQueueService $userGameQueueService,
        private ParentalControlService $parentalControlService,
    ) {}

    /**
     * Return the kid dashboard payload for the mobile app.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $games = Game::query()
            ->playable()
            ->orderBy('category')
            ->orderBy('name')
            ->get();

        $catalog = $this->gameCatalogPayload($games, $user);
        $profile = $user?->userProfile()->first();

        $queuedGames = $catalog['games']
            ->filter(fn (array $game): bool => ($game['category'] ?? null) === 'Recommended')
            ->values();

        $categories = $games
            ->groupBy(fn (Game $game): string => $game->category ?? 'Other')
            ->map(function ($group, string $name): array {
                $cover = $group->first(fn (Game $game): bool => filled($game->thumbnail));

                return [
                    'name' => $name,
                    'count' => $group->count(),
                    'imagePath' => $cover?->thumbnail,
                ];
            })
            ->values()
            ->all();

        $queueProgress = $user !== null
            ? $this->userGameQueueService->queueProgress($user)
            : ['completed' => 0, 'total' => 0];

        return response()->json([
            'child_name' => $profile?->child_name,
            'queued_games' => $queuedGames,
            'games' => $catalog['games'],
            'categories' => $categories,
            'queue_progress' => $queueProgress,
            'play_access' => $user !== null
                ? $this->parentalControlService->statusFor($user)
                : null,
            'game_queue' => $this->queueSnapshot($user),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function queueSnapshot(?User $user): array
    {
        if ($user === null) {
            return ['pending' => [], 'pending_count' => 0, 'completed_count' => 0, 'total_count' => 0];
        }

        $entries = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->with('game:id,name,routePath')
            ->orderBy('position')
            ->get();

        $pending = $entries
            ->filter(fn (UserGameQueue $entry): bool => $entry->status === GameQueueStatus::Pending)
            ->values();

        return [
            'pending' => $pending->map(fn (UserGameQueue $entry): array => [
                'game_id' => $entry->game_id,
                'game_name' => $entry->game?->name,
                'route_path' => $entry->game?->routePath,
                'position' => $entry->position,
            ])->all(),
            'pending_count' => $pending->count(),
            'completed_count' => $entries
                ->filter(fn (UserGameQueue $entry): bool => $entry->status === GameQueueStatus::Completed)
                ->count(),
            'total_count' => $entries->count(),
        ];
    }
}
