<?php

namespace App\Services;

use App\Enums\SkillScoreEventType;
use App\Models\Game;
use App\Models\GameHistory;
use App\Models\Score;
use App\Models\Skill;
use App\Models\SkillScoreHistory;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;

class SkillScoreService
{
    /**
     * @param  Collection<int, array{skill_id: int, skill_name: string, score: int}>  $skillScores
     */
    public function syncFromOnboarding(User $user, Collection $skillScores): void
    {
        $occurredAt = now();

        foreach ($skillScores as $row) {
            $skillId = (int) $row['skill_id'];
            $scoreValue = $this->clampSkillScore($skillId, $row['score']);

            Score::query()->updateOrCreate(
                [
                    'user_id' => $user->id,
                    'skill_id' => $skillId,
                ],
                [
                    'score' => $scoreValue,
                ],
            );

            SkillScoreHistory::query()->create([
                'user_id' => $user->id,
                'game_id' => null,
                'game_history_id' => null,
                'skill_id' => $skillId,
                'event_type' => SkillScoreEventType::Onboarding,
                'score_before' => 0,
                'score_after' => $scoreValue,
                'delta' => $scoreValue,
                'context' => ['source' => 'onboarding'],
                'occurred_at' => $occurredAt,
            ]);
        }
    }

    /**
     * @param  Collection<int, array{skill_id: int, skill_name: string, score: int}>  $skillScores
     */
    public function backfillOnboardingBaseline(User $user, Collection $skillScores): void
    {
        if (SkillScoreHistory::query()
            ->where('user_id', $user->id)
            ->where('event_type', SkillScoreEventType::Onboarding)
            ->exists()) {
            return;
        }

        $occurredAt = $user->updated_at ?? now();

        foreach ($skillScores as $row) {
            $skillId = (int) $row['skill_id'];
            $scoreValue = $this->clampSkillScore($skillId, $row['score']);

            SkillScoreHistory::query()->create([
                'user_id' => $user->id,
                'game_id' => null,
                'game_history_id' => null,
                'skill_id' => $skillId,
                'event_type' => SkillScoreEventType::Onboarding,
                'score_before' => 0,
                'score_after' => $scoreValue,
                'delta' => $scoreValue,
                'context' => ['source' => 'onboarding', 'backfilled' => true],
                'occurred_at' => $occurredAt,
            ]);
        }
    }

    /**
     * @param  array<string, mixed>  $context
     * @return array<int, array{
     *     skill_id: int,
     *     event_type: SkillScoreEventType,
     *     score_before: int,
     *     score_after: int,
     *     delta: int,
     *     context: array<string, mixed>
     * }>
     */
    public function applyGameAwards(User $user, Game $game, int $gameScorePercent, array $context = []): array
    {
        $awards = $game->skill_awards ?? [];
        $changes = [];

        if (! is_array($awards)) {
            Log::warning('Invalid skill_awards payload on game.', [
                'game_id' => $game->id,
            ]);

            return $changes;
        }

        foreach ($awards as $award) {
            if (! is_array($award)) {
                continue;
            }

            $skillId = $award['skill_id'] ?? null;
            $awardValue = $award['award'] ?? null;

            if (! is_numeric($skillId) || ! is_numeric($awardValue)) {
                Log::warning('Skipping malformed skill award entry.', [
                    'game_id' => $game->id,
                    'award' => $award,
                ]);

                continue;
            }

            $points = (int) round((int) $awardValue * ($gameScorePercent / 100));

            if ($points <= 0) {
                continue;
            }

            $score = Score::query()->firstOrCreate(
                [
                    'user_id' => $user->id,
                    'skill_id' => (int) $skillId,
                ],
                [
                    'score' => 0,
                ],
            );

            $before = $score->score;
            $after = $this->clampSkillScore((int) $skillId, $before + $points);
            $points = $after - $before;

            if ($points <= 0) {
                continue;
            }

            $score->update([
                'score' => $after,
            ]);

            $changes[] = [
                'skill_id' => (int) $skillId,
                'event_type' => SkillScoreEventType::Award,
                'score_before' => $before,
                'score_after' => $after,
                'delta' => $points,
                'context' => array_merge($context, [
                    'game_score_percent' => $gameScorePercent,
                    'award_base' => (int) $awardValue,
                ]),
            ];
        }

        return $changes;
    }

    /**
     * @param  array<string, mixed>  $context
     * @return array<int, array{
     *     skill_id: int,
     *     event_type: SkillScoreEventType,
     *     score_before: int,
     *     score_after: int,
     *     delta: int,
     *     context: array<string, mixed>
     * }>
     */
    public function applyGameRegressions(User $user, Game $game, int $regressionMultiplier, array $context = []): array
    {
        $changes = [];

        if ($regressionMultiplier <= 0) {
            return $changes;
        }

        $regressions = $game->skill_regressions ?? [];

        if (! is_array($regressions)) {
            Log::warning('Invalid skill_regressions payload on game.', [
                'game_id' => $game->id,
            ]);

            return $changes;
        }

        foreach ($regressions as $regression) {
            if (! is_array($regression)) {
                continue;
            }

            $skillId = $regression['skill_id'] ?? null;
            $regressionValue = $regression['regression'] ?? null;

            if (! is_numeric($skillId) || ! is_numeric($regressionValue)) {
                Log::warning('Skipping malformed skill regression entry.', [
                    'game_id' => $game->id,
                    'regression' => $regression,
                ]);

                continue;
            }

            $pointsToSubtract = (int) $regressionValue * $regressionMultiplier;

            if ($pointsToSubtract <= 0) {
                continue;
            }

            $score = Score::query()->firstOrCreate(
                [
                    'user_id' => $user->id,
                    'skill_id' => (int) $skillId,
                ],
                [
                    'score' => 0,
                ],
            );

            $before = $score->score;
            $after = max(0, $before - $pointsToSubtract);
            $actualDelta = $after - $before;

            $score->update([
                'score' => $after,
            ]);

            $changes[] = [
                'skill_id' => (int) $skillId,
                'event_type' => SkillScoreEventType::Regression,
                'score_before' => $before,
                'score_after' => $after,
                'delta' => $actualDelta,
                'context' => array_merge($context, [
                    'regression_multiplier' => $regressionMultiplier,
                    'regression_base' => (int) $regressionValue,
                ]),
            ];
        }

        return $changes;
    }

    /**
     * @param  array<int, array{
     *     skill_id: int,
     *     event_type: SkillScoreEventType,
     *     score_before: int,
     *     score_after: int,
     *     delta: int,
     *     context: array<string, mixed>
     * }>  $changes
     */
    public function persistSkillScoreHistories(
        User $user,
        Game $game,
        GameHistory $gameHistory,
        array $changes,
    ): void {
        foreach ($changes as $change) {
            SkillScoreHistory::query()->create([
                'user_id' => $user->id,
                'game_id' => $game->id,
                'game_history_id' => $gameHistory->id,
                'skill_id' => $change['skill_id'],
                'event_type' => $change['event_type'],
                'score_before' => $change['score_before'],
                'score_after' => $change['score_after'],
                'delta' => $change['delta'],
                'context' => $change['context'],
                'occurred_at' => $gameHistory->played_at,
            ]);
        }
    }

    /**
     * @return Collection<int, int>
     */
    public function scoresBySkillId(User $user): Collection
    {
        return Score::query()
            ->where('user_id', $user->id)
            ->pluck('score', 'skill_id');
    }

    private function clampSkillScore(int $skillId, int $score): int
    {
        $maxScore = (int) (Skill::query()->whereKey($skillId)->value('max_score') ?? 100);

        return min($maxScore, max(0, $score));
    }
}
