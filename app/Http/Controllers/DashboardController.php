<?php

namespace App\Http\Controllers;

use App\Enums\GameQueueStatus;
use App\Models\Game;
use App\Models\UserGameQueue;
use App\Services\UserGameQueueService;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $games = Game::query()
            ->orderBy('category')
            ->orderBy('name')
            ->get();

        $user = request()->user();
        $hasActiveAccount = $user !== null
            && $user->paymentTrackings()
                ->where('plan_type', 'premium')
                ->where('is_active', true)
                ->exists();

        // Align with Games page configuration
        $catalog = $this->gameCatalogPayload($games, $hasActiveAccount, $user);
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
        }

        $profile = $user?->userProfile()->first();
        $queuedGames = $catalog['games']->take(UserGameQueueService::QUEUE_SIZE)->values();

        Log::info('Dashboard loaded with unified catalog.', [
            'user_id' => $user?->id,
            'games_count' => $games->count(),
            'has_active_account' => $hasActiveAccount,
            'free_games_limit' => 3,
            'recommended_category' => $recommendedCategory,
            'recommended_game_ids' => $catalog['recommended_game_ids'] ?? [],
            'game_queue' => $queueSnapshot,
        ]);

        return Inertia::render('dashboard', [
            'childName' => $profile?->child_name,
            'queuedGames' => $queuedGames,
            'games' => $catalog['games'],
            'hasActiveAccount' => $hasActiveAccount,
            'freeGamesLimit' => 3,
            'recommendedCategory' => $recommendedCategory,
            'demoPrice' => 9.99,
        ]);
    }
}
