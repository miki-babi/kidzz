<?php

namespace App\Services;

use App\Enums\SkillScoreEventType;
use App\Models\GameHistory;
use App\Models\Score;
use App\Models\SkillScoreHistory;
use App\Models\User;
use Illuminate\Support\Collection;

class PlayerProgressService
{
    public function __construct(
        private OnboardingScoreCalculator $onboardingScoreCalculator,
        private SkillScoreService $skillScoreService,
    ) {}

    /**
     * @return array{
     *     child_name: ?string,
     *     assessed_at: ?string,
     *     focus_duration_minutes: int,
     *     task_accuracy: float,
     *     tracked_skills: int,
     *     initial_assessment: list<array{skill_id: int, skill_name: string, score: int}>,
     *     current_skills: list<array{skill_id: int, skill_name: string, score: int, change_from_baseline: int}>,
     *     timeline: list<array<string, mixed>>,
     *     skill_graphs: list<array{
     *         skill_id: int,
     *         skill_name: string,
     *         baseline: int,
     *         current: int,
     *         points: list<array{
     *             occurred_at: string,
     *             score: int,
     *             label: string,
     *             event_type: string,
     *             delta: int
     *         }>
     *     }>
     * }
     */
    public function forUser(User $user): array
    {
        $this->ensureOnboardingBaselineRecorded($user);

        $profile = $user->userProfile()->first();
        $onboardingRows = $this->onboardingHistory($user);
        $baselineBySkill = $onboardingRows->keyBy('skill_id');
        $assessedAt = $onboardingRows->min('occurred_at');

        $initialAssessment = $onboardingRows
            ->map(fn (SkillScoreHistory $row) => [
                'skill_id' => $row->skill_id,
                'skill_name' => $row->skill?->name ?? 'Unknown',
                'score' => $row->score_after,
            ])
            ->values()
            ->all();

        $currentSkills = Score::query()
            ->where('user_id', $user->id)
            ->with('skill')
            ->get()
            ->map(function (Score $score) use ($baselineBySkill) {
                $baseline = $baselineBySkill->get($score->skill_id);
                $baselineScore = $baseline?->score_after ?? 0;

                return [
                    'skill_id' => $score->skill_id,
                    'skill_name' => $score->skill?->name ?? 'Unknown',
                    'score' => $score->score,
                    'change_from_baseline' => $score->score - $baselineScore,
                ];
            })
            ->sortBy('skill_name')
            ->values()
            ->all();

        $timeline = $this->buildTimeline($user, $onboardingRows);
        $skillGraphs = $this->buildSkillGraphs($user);
        $sessionStats = $this->sessionStats($user);

        return [
            'child_name' => $profile?->child_name,
            'assessed_at' => $assessedAt?->toIso8601String(),
            'focus_duration_minutes' => $sessionStats['focus_duration_minutes'],
            'task_accuracy' => $sessionStats['task_accuracy'],
            'tracked_skills' => count($currentSkills),
            'initial_assessment' => $initialAssessment,
            'current_skills' => $currentSkills,
            'timeline' => $timeline,
            'skill_graphs' => $skillGraphs,
        ];
    }

    /**
     * @return array{focus_duration_minutes: int, task_accuracy: float}
     */
    private function sessionStats(User $user): array
    {
        $stats = GameHistory::query()
            ->where('user_id', $user->id)
            ->toBase()
            ->selectRaw('COALESCE(SUM(duration), 0) as total_duration')
            ->selectRaw('AVG(session_score) as average_session_score')
            ->first();

        $totalDurationSeconds = (int) ($stats->total_duration ?? 0);
        $averageSessionScore = $stats->average_session_score;

        return [
            'focus_duration_minutes' => (int) round($totalDurationSeconds / 60),
            'task_accuracy' => $averageSessionScore === null
                ? 0.0
                : round((float) $averageSessionScore, 1),
        ];
    }

    public function ensureOnboardingBaselineRecorded(User $user): void
    {
        if (! $user->onboarded) {
            return;
        }

        $hasOnboardingHistory = SkillScoreHistory::query()
            ->where('user_id', $user->id)
            ->where('event_type', SkillScoreEventType::Onboarding)
            ->exists();

        if ($hasOnboardingHistory) {
            return;
        }

        $calculatedScores = $this->onboardingScoreCalculator->calculate($user);

        if ($calculatedScores->isEmpty()) {
            $calculatedScores = Score::query()
                ->where('user_id', $user->id)
                ->with('skill')
                ->get()
                ->map(fn (Score $score) => [
                    'skill_id' => $score->skill_id,
                    'skill_name' => $score->skill?->name ?? 'Unknown',
                    'score' => $score->score,
                ]);
        }

        if ($calculatedScores->isNotEmpty()) {
            $this->skillScoreService->backfillOnboardingBaseline($user, $calculatedScores);
        }
    }

    /**
     * @return Collection<int, SkillScoreHistory>
     */
    private function onboardingHistory(User $user): Collection
    {
        return SkillScoreHistory::query()
            ->where('user_id', $user->id)
            ->where('event_type', SkillScoreEventType::Onboarding)
            ->with('skill')
            ->orderBy('occurred_at')
            ->get();
    }

    /**
     * @param  Collection<int, SkillScoreHistory>  $onboardingRows
     * @return list<array<string, mixed>>
     */
    private function buildTimeline(User $user, Collection $onboardingRows): array
    {
        $entries = [];

        if ($onboardingRows->isNotEmpty()) {
            $entries[] = [
                'type' => 'onboarding',
                'occurred_at' => $onboardingRows->min('occurred_at')?->toIso8601String(),
                'skills' => $onboardingRows->map(fn (SkillScoreHistory $row) => [
                    'skill_id' => $row->skill_id,
                    'skill_name' => $row->skill?->name ?? 'Unknown',
                    'score' => $row->score_after,
                ])->values()->all(),
            ];
        }

        $sessions = GameHistory::query()
            ->where('user_id', $user->id)
            ->with([
                'game',
                'skillScoreHistories.skill',
            ])
            ->orderByDesc('played_at')
            ->get();

        foreach ($sessions as $session) {
            $skillChanges = $session->skillScoreHistories->map(fn (SkillScoreHistory $entry) => [
                'skill_id' => $entry->skill_id,
                'skill_name' => $entry->skill?->name ?? 'Unknown',
                'event_type' => $entry->event_type->value,
                'score_before' => $entry->score_before,
                'score_after' => $entry->score_after,
                'delta' => $entry->delta,
            ])->values()->all();

            $totalAwarded = $session->skillScoreHistories
                ->where('delta', '>', 0)
                ->sum('delta');

            $totalRegressed = abs($session->skillScoreHistories
                ->where('delta', '<', 0)
                ->sum('delta'));

            $netChange = $session->skillScoreHistories->sum('delta');

            $entries[] = [
                'type' => 'game_session',
                'occurred_at' => $session->played_at?->toIso8601String(),
                'game_id' => $session->game_id,
                'game_name' => $session->game?->name ?? 'Unknown Game',
                'game_route' => $session->game?->routePath,
                'session_score' => $session->session_score,
                'duration' => $session->duration,
                'hint_count' => $session->hint_count,
                'retry_count' => $session->retry_count,
                'regression_applied' => $session->regression_applied,
                'total_awarded' => $totalAwarded,
                'total_regressed' => $totalRegressed,
                'net_change' => $netChange,
                'skill_changes' => $skillChanges,
            ];
        }

        return $entries;
    }

    /**
     * @return list<array{
     *     skill_id: int,
     *     skill_name: string,
     *     baseline: int,
     *     current: int,
     *     points: list<array{
     *         occurred_at: string,
     *         score: int,
     *         label: string,
     *         event_type: string,
     *         delta: int
     *     }>
     * }>
     */
    private function buildSkillGraphs(User $user): array
    {
        $histories = SkillScoreHistory::query()
            ->where('user_id', $user->id)
            ->with(['skill', 'game'])
            ->orderBy('occurred_at')
            ->orderBy('id')
            ->get();

        return $histories
            ->groupBy('skill_id')
            ->map(function (Collection $rows, int $skillId) {
                /** @var SkillScoreHistory $first */
                $first = $rows->first();
                $baseline = $rows
                    ->firstWhere('event_type', SkillScoreEventType::Onboarding)
                    ?->score_after ?? ($first?->score_before ?? 0);

                $points = $rows->map(function (SkillScoreHistory $row) {
                    return [
                        'occurred_at' => ($row->occurred_at ?? $row->created_at)?->toIso8601String() ?? '',
                        'score' => $row->score_after,
                        'label' => $this->graphPointLabel($row),
                        'event_type' => $row->event_type->value,
                        'delta' => $row->delta,
                    ];
                })->values()->all();

                $lastPoint = $rows->last();

                return [
                    'skill_id' => $skillId,
                    'skill_name' => $first?->skill?->name ?? 'Unknown',
                    'baseline' => $baseline,
                    'current' => $lastPoint?->score_after ?? $baseline,
                    'points' => $points,
                ];
            })
            ->sortBy('skill_name')
            ->values()
            ->all();
    }

    private function graphPointLabel(SkillScoreHistory $row): string
    {
        if ($row->event_type === SkillScoreEventType::Onboarding) {
            return 'Initial assessment';
        }

        $gameName = $row->game?->name;

        if ($gameName !== null) {
            return $gameName;
        }

        return match ($row->event_type) {
            SkillScoreEventType::Award => 'Skill gain',
            SkillScoreEventType::Regression => 'Skill regression',
            default => 'Update',
        };
    }
}
