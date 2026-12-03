<?php

namespace App\Services;

use App\Enums\SkillScoreEventType;
use App\Models\Game;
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
        private UserGameQueueService $userGameQueueService,
        private ShadingPerformanceProfileService $shadingPerformanceProfileService,
    ) {}

    /**
     * @return array{
     *     child_name: ?string,
     *     age: int|null,
     *     gender: ?string,
     *     sensory_sensitivity: ?string,
     *     assessed_at: ?string,
     *     focus_duration_minutes: int,
     *     task_accuracy: float,
     *     tracked_skills: int,
     *     games_played: int,
     *     summary: array{
     *         total_points_gained: int,
     *         skills_improving: int,
     *         skills_stable: int,
     *         skills_needs_practice: int,
     *         skills_declining: int,
     *         games_played: int,
     *         focus_duration_minutes: int,
     *         task_accuracy: float
     *     },
     *     focus_skills: list<array{
     *         skill_id: int,
     *         skill_name: string,
     *         description: ?string,
     *         score: int,
     *         baseline_score: int,
     *         change_from_baseline: int,
     *         status: string
     *     }>,
     *     recommended_games: list<array{
     *         id: int,
     *         name: string,
     *         route_path: ?string,
     *         description: ?string
     *     }>,
     *     initial_assessment: list<array{skill_id: int, skill_name: string, description: ?string, score: int}>,
     *     current_skills: list<array{
     *         skill_id: int,
     *         skill_name: string,
     *         description: ?string,
     *         score: int,
     *         baseline_score: int,
     *         change_from_baseline: int,
     *         status: string
     *     }>,
     *     timeline: list<array<string, mixed>>,
     *     shading_summary: array{
     *         attempts: int,
     *         completed_attempts: int,
     *         completion_rate: float,
     *         average_coverage: float,
     *         average_color_accuracy: float,
     *         boundary_control: float,
     *         average_checks: float,
     *         trend: string,
     *         target_level: int|null,
     *         profile_score: float|null
     *     },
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
                'description' => $row->skill?->description,
                'score' => $row->score_after,
            ])
            ->values()
            ->all();

        $currentSkills = Score::query()
            ->where('user_id', $user->id)
            ->with('skill:id,name,description')
            ->get()
            ->map(function (Score $score) use ($baselineBySkill) {
                $baseline = $baselineBySkill->get($score->skill_id);
                $baselineScore = $baseline?->score_after ?? 0;
                $changeFromBaseline = $score->score - $baselineScore;

                return [
                    'skill_id' => $score->skill_id,
                    'skill_name' => $score->skill?->name ?? 'Unknown',
                    'description' => $score->skill?->description,
                    'score' => $score->score,
                    'baseline_score' => $baselineScore,
                    'change_from_baseline' => $changeFromBaseline,
                    'status' => $this->skillStatus($changeFromBaseline),
                ];
            })
            ->sortBy('skill_name')
            ->values()
            ->all();

        $timeline = $this->buildTimeline($user, $onboardingRows);
        $skillGraphs = $this->buildSkillGraphs($user);
        $sessionStats = $this->sessionStats($user);
        $gamesPlayed = $this->gamesPlayedCount($user);
        $focusSkills = $this->selectFocusSkills($currentSkills);
        $recommendedGames = $this->mapRecommendedGames(
            $this->userGameQueueService->recommendedGamesForFocus(
                $user,
                array_column($focusSkills, 'skill_id'),
                3,
            ),
        );

        $summary = $this->buildSummary($currentSkills, $sessionStats, $gamesPlayed);

        return [
            'child_name' => $profile?->child_name,
            'age' => $profile?->age,
            'gender' => $profile?->gender,
            'sensory_sensitivity' => $profile?->sensory_sensitivity,
            'assessed_at' => $assessedAt?->toIso8601String(),
            'focus_duration_minutes' => $sessionStats['focus_duration_minutes'],
            'task_accuracy' => $sessionStats['task_accuracy'],
            'tracked_skills' => count($currentSkills),
            'games_played' => $gamesPlayed,
            'summary' => $summary,
            'focus_skills' => $focusSkills,
            'recommended_games' => $recommendedGames,
            'initial_assessment' => $initialAssessment,
            'current_skills' => $currentSkills,
            'timeline' => $timeline,
            'skill_graphs' => $skillGraphs,
            'shading_summary' => $this->shadingPerformanceProfileService
                ->summaryForUser($user),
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

    private function gamesPlayedCount(User $user): int
    {
        return GameHistory::query()
            ->where('user_id', $user->id)
            ->count();
    }

    /**
     * @param  list<array{
     *     skill_id: int,
     *     skill_name: string,
     *     description: ?string,
     *     score: int,
     *     baseline_score: int,
     *     change_from_baseline: int,
     *     status: string
     * }>  $currentSkills
     * @param  array{focus_duration_minutes: int, task_accuracy: float}  $sessionStats
     * @return array{
     *     total_points_gained: int,
     *     skills_improving: int,
     *     skills_stable: int,
     *     skills_needs_practice: int,
     *     skills_declining: int,
     *     games_played: int,
     *     focus_duration_minutes: int,
     *     task_accuracy: float
     * }
     */
    private function buildSummary(array $currentSkills, array $sessionStats, int $gamesPlayed): array
    {
        $improving = 0;
        $stable = 0;
        $needsPractice = 0;
        $declining = 0;
        $totalPointsGained = 0;

        foreach ($currentSkills as $skill) {
            $change = $skill['change_from_baseline'];

            if ($change > 0) {
                $improving++;
                $totalPointsGained += $change;
            } elseif ($change < 0) {
                $declining++;
            } else {
                $stable++;
                $needsPractice++;
            }
        }

        return [
            'total_points_gained' => $totalPointsGained,
            'skills_improving' => $improving,
            'skills_stable' => $stable,
            'skills_needs_practice' => $needsPractice,
            'skills_declining' => $declining,
            'games_played' => $gamesPlayed,
            'focus_duration_minutes' => $sessionStats['focus_duration_minutes'],
            'task_accuracy' => $sessionStats['task_accuracy'],
        ];
    }

    /**
     * Prefer zero-change skills (needs practice), then declining, then weakest gains.
     *
     * @param  list<array{
     *     skill_id: int,
     *     skill_name: string,
     *     description: ?string,
     *     score: int,
     *     baseline_score: int,
     *     change_from_baseline: int,
     *     status: string
     * }>  $currentSkills
     * @return list<array{
     *     skill_id: int,
     *     skill_name: string,
     *     description: ?string,
     *     score: int,
     *     baseline_score: int,
     *     change_from_baseline: int,
     *     status: string
     * }>
     */
    private function selectFocusSkills(array $currentSkills, int $limit = 2): array
    {
        if ($currentSkills === [] || $limit < 1) {
            return [];
        }

        $sorted = collect($currentSkills)
            ->sort(function (array $left, array $right): int {
                $priorityCompare = $this->focusPriority($left['change_from_baseline'])
                    <=> $this->focusPriority($right['change_from_baseline']);

                if ($priorityCompare !== 0) {
                    return $priorityCompare;
                }

                $changeCompare = $left['change_from_baseline'] <=> $right['change_from_baseline'];

                if ($changeCompare !== 0) {
                    return $changeCompare;
                }

                $scoreCompare = $left['score'] <=> $right['score'];

                if ($scoreCompare !== 0) {
                    return $scoreCompare;
                }

                return strcmp($left['skill_name'], $right['skill_name']);
            })
            ->values();

        return $sorted->take($limit)->values()->all();
    }

    private function focusPriority(int $changeFromBaseline): int
    {
        if ($changeFromBaseline === 0) {
            return 0;
        }

        if ($changeFromBaseline < 0) {
            return 1;
        }

        return 2;
    }

    private function skillStatus(int $changeFromBaseline): string
    {
        if ($changeFromBaseline > 0) {
            return 'improving';
        }

        if ($changeFromBaseline < 0) {
            return 'declining';
        }

        return 'needs_practice';
    }

    /**
     * @param  Collection<int, Game>  $games
     * @return list<array{id: int, name: string, route_path: ?string, description: ?string}>
     */
    private function mapRecommendedGames(Collection $games): array
    {
        return $games
            ->map(fn (Game $game): array => [
                'id' => $game->id,
                'name' => $game->name,
                'route_path' => $game->routePath,
                'description' => $game->description,
            ])
            ->values()
            ->all();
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
            ->with('skill:id,name,description')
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
                    'description' => $row->skill?->description,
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
