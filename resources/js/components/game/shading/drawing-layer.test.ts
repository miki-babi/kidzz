import { describe, expect, it } from 'vitest';
import { toBoundedShadingSummary } from '@/components/game/shading/drawing-layer';
import type { ValidationResult } from '@/types/shading';

describe('bounded shading result summaries', () => {
    it('keeps only bounded, allow-listed validation aggregates', () => {
        const result: ValidationResult = {
            score: 100,
            stars: 7,
            completed: true,
            overallCoverage: 1.2,
            overallColorAccuracy: Number.POSITIVE_INFINITY,
            outOfBoundsPercentage: -0.2,
            outsidePaintedPixels: 999,
            totalPaintedPixels: 1000,
            regions: [
                {
                    regionKey: 'sky',
                    paintedPixels: 900,
                    totalPixels: 1000,
                    coverage: 1.4,
                    meanColorDistance: 3,
                    colorAccuracy: -1,
                    coveragePassed: true,
                    colorPassed: true,
                    passed: true,
                },
                {
                    regionKey: 'unknown',
                    paintedPixels: 10,
                    totalPixels: 10,
                    coverage: 1,
                    meanColorDistance: 0,
                    colorAccuracy: 1,
                    coveragePassed: true,
                    colorPassed: true,
                    passed: true,
                },
            ],
        };

        expect(toBoundedShadingSummary(result, ['sky'])).toEqual({
            passed: true,
            stars: 3,
            overallCoverage: 1,
            overallColorAccuracy: 0,
            outOfBoundsPercentage: 0,
            regions: [
                {
                    regionKey: 'sky',
                    coverage: 1,
                    colorAccuracy: 0,
                    passed: true,
                },
            ],
        });
    });
});
