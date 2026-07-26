<?php

namespace App\Services;

use App\Enums\GameAttemptStatus;
use App\Enums\GameEngine;
use App\Models\GameAttempt;
use App\Models\User;
use Illuminate\Support\Collection;

class ShadingPerformanceProfileService
{
    /**
     * @return array{
     *     attempt_count: int,
     *     coverage: float,
     *     color: float,
     *     efficiency: float,
     *     boundary_control: float,
     *     score: float,
     *     target_level: int
     * }|null
     */
    public function forUser(User $user): ?array
    {
        $attempts = GameAttempt::query()
            ->whereBelongsTo($user)
            ->where('status', GameAttemptStatus::Completed)
            ->whereNotNull('overall_coverage')
            ->whereNotNull('overall_color_accuracy')
            ->whereNotNull('out_of_bounds_percentage')
            ->whereHas('game', fn ($query) => $query->where('engine', GameEngine::Shading))
            ->latest('ended_at')
            ->latest('id')
            ->limit(20)
            ->get();

        if ($attempts->count() < 3) {
            return null;
        }

        $coverage = 0.0;
        $color = 0.0;
        $efficiency = 0.0;
        $boundary = 0.0;
        $totalWeight = 0.0;

        foreach ($attempts->values() as $index => $attempt) {
            $weight = 0.75 ** $index;
            $checkEfficiency = 1 / max(1, $attempt->check_count);
            $hintEfficiency = 1 / (1 + max(0, $attempt->hint_count));

            $coverage += $this->clamp((float) $attempt->overall_coverage) * $weight;
            $color += $this->clamp((float) $attempt->overall_color_accuracy) * $weight;
            $efficiency += (($checkEfficiency + $hintEfficiency) / 2) * $weight;
            $boundary += $this->clamp(1 - (float) $attempt->out_of_bounds_percentage) * $weight;
            $totalWeight += $weight;
        }

        $coverage /= $totalWeight;
        $color /= $totalWeight;
        $efficiency /= $totalWeight;
        $boundary /= $totalWeight;
        $score = ($coverage * 0.40)
            + ($color * 0.35)
            + ($efficiency * 0.15)
            + ($boundary * 0.10);

        return [
            'attempt_count' => $attempts->count(),
            'coverage' => round($coverage * 100, 2),
            'color' => round($color * 100, 2),
            'efficiency' => round($efficiency * 100, 2),
            'boundary_control' => round($boundary * 100, 2),
            'score' => round($score * 100, 2),
            'target_level' => match (true) {
                $score >= 0.80 => 3,
                $score >= 0.60 => 2,
                default => 1,
            },
        ];
    }

    /**
     * @return array{
     *     attempts: int,
     *     completed_attempts: int,
     *     completion_rate: float,
     *     average_coverage: float,
     *     average_color_accuracy: float,
     *     boundary_control: float,
     *     average_checks: float,
     *     trend: string,
     *     target_level: int|null,
     *     profile_score: float|null
     * }
     */
    public function summaryForUser(User $user): array
    {
        $attempts = GameAttempt::query()
            ->whereBelongsTo($user)
            ->whereHas(
                'game',
                fn ($query) => $query->where('engine', GameEngine::Shading),
            )
            ->latest('ended_at')
            ->latest('id')
            ->get();
        $completed = $attempts
            ->filter(
                fn (GameAttempt $attempt): bool => $attempt->status
                    === GameAttemptStatus::Completed,
            )
            ->values();
        $attemptCount = $attempts->count();
        $completedCount = $completed->count();
        $profile = $this->forUser($user);

        return [
            'attempts' => $attemptCount,
            'completed_attempts' => $completedCount,
            'completion_rate' => $attemptCount > 0
                ? round($completedCount / $attemptCount, 4)
                : 0.0,
            'average_coverage' => $this->average($completed, 'overall_coverage'),
            'average_color_accuracy' => $this->average(
                $completed,
                'overall_color_accuracy',
            ),
            'boundary_control' => $completed->isNotEmpty()
                ? round(
                    $completed->average(
                        fn (GameAttempt $attempt): float => $this->clamp(
                            1 - (float) $attempt->out_of_bounds_percentage,
                        ),
                    ),
                    4,
                )
                : 0.0,
            'average_checks' => $completed->isNotEmpty()
                ? round((float) $completed->average('check_count'), 2)
                : 0.0,
            'trend' => $this->trend($completed),
            'target_level' => $profile['target_level'] ?? null,
            'profile_score' => $profile['score'] ?? null,
        ];
    }

    /**
     * @param  Collection<int, GameAttempt>  $attempts
     */
    private function average(Collection $attempts, string $attribute): float
    {
        if ($attempts->isEmpty()) {
            return 0.0;
        }

        return round(
            $this->clamp((float) $attempts->average($attribute)),
            4,
        );
    }

    /**
     * @param  Collection<int, GameAttempt>  $attempts
     */
    private function trend(Collection $attempts): string
    {
        if ($attempts->count() < 3) {
            return 'not_enough_data';
        }

        $quality = fn (GameAttempt $attempt): float => (
            (float) $attempt->overall_coverage
            + (float) $attempt->overall_color_accuracy
            + $this->clamp(1 - (float) $attempt->out_of_bounds_percentage)
        ) / 3;
        $window = min(3, intdiv($attempts->count(), 2));
        $recent = (float) $attempts->take($window)->average($quality);
        $older = (float) $attempts
            ->slice($window, $window)
            ->average($quality);
        $difference = $recent - $older;

        return match (true) {
            $difference >= 0.03 => 'improving',
            $difference <= -0.03 => 'declining',
            default => 'steady',
        };
    }

    private function clamp(float $value): float
    {
        return min(1.0, max(0.0, $value));
    }
}
