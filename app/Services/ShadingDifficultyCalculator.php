<?php

namespace App\Services;

use App\Models\GameRegion;

class ShadingDifficultyCalculator
{
    /**
     * @param  iterable<int, GameRegion|array<string, mixed>>  $regions
     * @return array{score: float, level: int}
     */
    public function calculate(iterable $regions, float $edgeComplexity = 0.0): array
    {
        $requiredCount = 0;
        $coveragePressure = 0.0;
        $tolerancePressure = 0.0;
        $smallRegionPressure = 0.0;

        foreach ($regions as $region) {
            $required = (bool) $this->value($region, 'required', true);

            if (! $required) {
                continue;
            }

            $requiredCount++;
            $requiredCoverage = (float) $this->value($region, 'required_coverage', 0.8);
            $colorTolerance = (int) $this->value($region, 'color_tolerance', 40);
            $pixelCount = (int) $this->value($region, 'pixel_count', 0);

            $coveragePressure += $this->clamp($requiredCoverage);
            $tolerancePressure += 1 - $this->clamp($colorTolerance / 100);
            $smallRegionPressure += 1 - $this->clamp($pixelCount / 10000);
        }

        if ($requiredCount === 0) {
            return [
                'score' => 0.0,
                'level' => 1,
            ];
        }

        $score = min(30, ($requiredCount / 8) * 30);
        $score += ($coveragePressure / $requiredCount) * 25;
        $score += ($tolerancePressure / $requiredCount) * 20;
        $score += ($smallRegionPressure / $requiredCount) * 10;
        $score += $this->clamp($edgeComplexity) * 15;
        $score = round($this->clamp($score / 100) * 100, 2);

        return [
            'score' => $score,
            'level' => match (true) {
                $score >= 70 => 3,
                $score >= 40 => 2,
                default => 1,
            },
        ];
    }

    private function value(GameRegion|array $region, string $key, mixed $default): mixed
    {
        if (is_array($region)) {
            return $region[$key] ?? $default;
        }

        return $region->getAttribute($key) ?? $default;
    }

    private function clamp(float $value): float
    {
        return min(1.0, max(0.0, $value));
    }
}
