<?php

namespace App\Http\Controllers;

use App\Enums\GameQueueStatus;
use App\Models\Game;
use App\Models\UserGameQueue;
use App\Services\ParentalControlService;
use App\Services\UserGameQueueService;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __construct(
        private UserGameQueueService $userGameQueueService,
        private ParentalControlService $parentalControlService,
    ) {}

    public function index()
    {
        $games = Game::query()
            ->webPlayable()
            ->with('publishedVersion')
            ->orderBy('category')
            ->orderBy('name')
            ->get();

        $user = request()->user();
        $hasActiveAccount = $user !== null
            && $user->paymentTrackings()
                ->where('plan_type', 'premium')
                ->where('is_active', true)
                ->exists();

        $catalog = $this->gameCatalogPayload($games, $user);
        $recommendedCategory = collect($catalog['recommended_game_ids'])
            ->map(fn (int $id): ?string => $games->firstWhere('id', $id)?->category)
            ->filter()
            ->countBy()
            ->sortDesc()
            ->keys()
            ->first() ?? 'Recommended';

        $queueSnapshot = [
            'pending' => [],
            'pending_count' => 0,
            'completed_count' => 0,
            'total_count' => 0,
        ];

        $queueProgress = [
            'completed' => 0,
            'total' => 0,
        ];

        if ($user !== null) {
            $queueEntries = UserGameQueue::query()
                ->where('user_id', $user->id)
                ->with('game:id,name,routePath')
                ->orderBy('position')
                ->get();

            $pendingEntries = $queueEntries
                ->filter(fn (UserGameQueue $entry): bool => $entry->status === GameQueueStatus::Pending)
                ->values();

            $queueSnapshot = [
                'pending' => $pendingEntries
                    ->map(fn (UserGameQueue $entry): array => [
                        'game_id' => $entry->game_id,
                        'game_name' => $entry->game?->name,
                        'route_path' => $entry->game?->routePath,
                        'position' => $entry->position,
                    ])
                    ->all(),
                'pending_count' => $pendingEntries->count(),
                'completed_count' => $queueEntries
                    ->filter(fn (UserGameQueue $entry): bool => $entry->status === GameQueueStatus::Completed)
                    ->count(),
                'total_count' => $queueEntries->count(),
            ];

            $queueProgress = $this->userGameQueueService->queueProgress($user);
        }

        $profile = $user?->userProfile()->first();
        $queuedGames = $catalog['games']
            ->filter(fn (array $game): bool => ($game['category'] ?? null) === 'Recommended')
            ->values();

        $categories = $games
            ->groupBy(fn (Game $game): string => $game->category ?? 'Other')
            ->map(function ($group, string $name): array {
                /** @var Collection<int, Game> $group */
                $cover = $group->first(fn (Game $game): bool => filled($game->thumbnail));

                return [
                    'name' => $name,
                    'count' => $group->count(),
                    'imagePath' => $cover?->thumbnail,
                ];
            })
            ->values()
            ->all();

        Log::info('Dashboard loaded with unified catalog.', [
            'user_id' => $user?->id,
            'games_count' => $games->count(),
            'has_active_account' => $hasActiveAccount,
            'recommended_category' => $recommendedCategory,
            'recommended_game_ids' => $catalog['recommended_game_ids'] ?? [],
            'game_queue' => $queueSnapshot,
        ]);

        return Inertia::render('dashboard', [
            'childName' => $profile?->child_name,
            'queuedGames' => $queuedGames,
            'games' => $catalog['games'],
            'hasActiveAccount' => $hasActiveAccount,
            'recommendedCategory' => $recommendedCategory,
            'demoPrice' => 9.99,
            'queueProgress' => $queueProgress,
            'categories' => $categories,
            'play_access' => $user !== null
                ? $this->parentalControlService->statusFor($user)
                : null,
        ]);
    }
}
