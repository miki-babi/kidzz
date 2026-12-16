<?php

namespace App\Actions\Games;

use App\Models\Game;
use App\Models\GameHistory;
use App\Models\GameScore;
use App\Models\SyncedEvent;
use App\Models\User;
use App\Services\SkillScoreService;
use App\Services\UserGameQueueService;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;

class CompleteGameSession
{
    public function __construct(
        private SkillScoreService $skillScoreService,
        private UserGameQueueService $userGameQueueService,
    ) {}

    /**
     * @param  array<string, mixed>  $context
     * @param  CarbonInterface|null  $playedAt  Override for synced historical events; defaults to now.
     * @param  string|null  $clientEventId  Ledger idempotency key for client-originated events.
     *                                      Null means server-originated — a ledger id is generated.
     */
    public function handle(
        User $user,
        Game $game,
        int $score,
        int $duration,
        int $hintCount = 0,
        int $retryCount = 0,
        array $context = [],
        ?CarbonInterface $playedAt = null,
        ?string $clientEventId = null,
    ): GameHistory {
        $score = min(100, max(0, $score));
        $duration = max(0, $duration);
        $hintCount = max(0, $hintCount);
        $retryCount = max(0, $retryCount);
        $playedAt ??= now();

        return DB::transaction(function () use ($user, $game, $score, $duration, $hintCount, $retryCount, $context, $playedAt, $clientEventId): GameHistory {
            $regressionApplied = $this->calculateRegressionMultiplier(
                $game,
                $hintCount,
                $retryCount,
            );
            $scoreRegression = max(0, (int) ($game->score_regression ?? 0));
            $adjustedScore = max(0, $score - ($regressionApplied * $scoreRegression));

            $gameScore = GameScore::query()
                ->where('user_id', $user->id)
                ->where('game_id', $game->id)
                ->lockForUpdate()
                ->first();

            if ($gameScore) {
                $gameScore->update([
                    'score' => max($gameScore->score, $adjustedScore),
                    'hint_used' => $gameScore->hint_used || $hintCount > 0,
                    'hint_count' => max((int) $gameScore->hint_count, $hintCount),
                    'retry_count' => max((int) $gameScore->retry_count, $retryCount),
                    'regression_applied' => max((int) $gameScore->regression_applied, $regressionApplied),
                ]);
            } else {
                $gameScore = GameScore::query()->create([
                    'user_id' => $user->id,
                    'game_id' => $game->id,
                    'score' => $adjustedScore,
                    'hint_used' => $hintCount > 0,
                    'hint_count' => $hintCount,
                    'retry_count' => $retryCount,
                    'regression_applied' => $regressionApplied,
                ]);
            }

            $gameHistory = GameHistory::query()->create([
                'user_id' => $user->id,
                'game_id' => $game->id,
                'game_score_id' => $gameScore->id,
                'played_at' => $playedAt,
                'duration' => $duration,
                'session_score' => $adjustedScore,
                'hint_count' => $hintCount,
                'retry_count' => $retryCount,
                'regression_applied' => $regressionApplied,
            ]);

            $skillContext = array_merge([
                'hint_count' => $hintCount,
                'retry_count' => $retryCount,
                'regression_multiplier' => $regressionApplied,
            ], $context);

            $awardChanges = $this->skillScoreService->applyGameAwards(
                $user,
                $game,
                $adjustedScore,
                $skillContext,
            );

            $regressionChanges = $this->skillScoreService->applyGameRegressions(
                $user,
                $game,
                $regressionApplied,
                $skillContext,
            );

            $this->skillScoreService->persistSkillScoreHistories(
                $user,
                $game,
                $gameHistory,
                array_merge($awardChanges, $regressionChanges),
            );

            $this->userGameQueueService->markCompleted($user, $game, $playedAt);
            $this->userGameQueueService->advanceAfterCompletion($user);

            $this->recordLedgerEvent(
                $user,
                $game,
                $gameHistory,
                $score,
                $duration,
                $hintCount,
                $retryCount,
                $playedAt,
                $context,
                $clientEventId,
            );

            return $gameHistory;
        });
    }

    /**
     * Write the universal per-user event ledger row. Payload carries the raw
     * scoring inputs so any replica (device) can recompute identical results.
     *
     * @param  array<string, mixed>  $context
     */
    private function recordLedgerEvent(
        User $user,
        Game $game,
        GameHistory $gameHistory,
        int $score,
        int $duration,
        int $hintCount,
        int $retryCount,
        CarbonInterface $playedAt,
        array $context,
        ?string $clientEventId,
    ): void {
        $payload = [
            'game_route' => $game->routePath,
            'game_id' => $game->id,
            'score' => $score,
            'duration' => $duration,
            'hint_count' => $hintCount,
            'retry_count' => $retryCount,
        ];

        foreach (['shading', 'stars', 'overall_coverage', 'overall_color_accuracy', 'out_of_bounds_percentage', 'check_count'] as $key) {
            if (array_key_exists($key, $context)) {
                $payload[$key] = $context[$key];
            }
        }

        // Shading completions are their own event type so replicas can rebuild
        // the attempt metrics the performance profile needs; everything else
        // is a plain game result.
        $type = ($context['shading'] ?? false) === true
            ? SyncedEvent::TYPE_SHADING_RESULT
            : SyncedEvent::TYPE_GAME_RESULT;

        SyncedEvent::query()->create([
            'user_id' => $user->id,
            'client_event_id' => $clientEventId ?? 'server-game-history-'.$gameHistory->id,
            'type' => $type,
            'payload' => $payload,
            'occurred_at' => $playedAt,
        ]);
    }

    private function calculateRegressionMultiplier(
        Game $game,
        int $hintCount,
        int $retryCount,
    ): int {
        $multiplier = 0;

        $hintThreshold = (int) ($game->hint_penalty_threshold ?? 0);

        if ($hintThreshold > 0) {
            $multiplier += (int) floor($hintCount / $hintThreshold);
        }

        $retryThreshold = (int) ($game->retry_penalty_threshold ?? 0);

        if ($retryThreshold > 0) {
            $multiplier += (int) floor($retryCount / $retryThreshold);
        }

        return $multiplier;
    }
}
