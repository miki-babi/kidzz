<?php

namespace App\Actions\Games;

use App\Models\Game;
use App\Models\GameHistory;
use App\Models\GameScore;
use App\Models\User;
use App\Services\SkillScoreService;
use App\Services\UserGameQueueService;
use Illuminate\Support\Facades\DB;

class CompleteGameSession
{
    public function __construct(
        private SkillScoreService $skillScoreService,
        private UserGameQueueService $userGameQueueService,
    ) {}

    /**
     * @param  array<string, mixed>  $context
     */
    public function handle(
        User $user,
        Game $game,
        int $score,
        int $duration,
        int $hintCount = 0,
        int $retryCount = 0,
        array $context = [],
    ): GameHistory {
        $score = min(100, max(0, $score));
        $duration = max(0, $duration);
        $hintCount = max(0, $hintCount);
        $retryCount = max(0, $retryCount);

        return DB::transaction(function () use ($user, $game, $score, $duration, $hintCount, $retryCount, $context): GameHistory {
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
                'played_at' => now(),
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

            $this->userGameQueueService->markCompleted($user, $game);

            $games = Game::query()
                ->assignable()
                ->orderBy('category')
                ->orderBy('name')
                ->get();

            $this->userGameQueueService->generateQueue($user, $games);

            return $gameHistory;
        });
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
