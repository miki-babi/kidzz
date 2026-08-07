import type { ValidationResult } from '@/types/shading';

export function scoreFromFrontendAggregates(input: {
    regions: Array<{
        required: boolean;
        points: number;
        requiredCoverage: number;
        colorTolerance: number;
        paintedPixels: number;
        totalPixels: number;
        meanColorDistance: number;
    }>;
    starThresholds: [number, number, number];
}): Pick<ValidationResult, 'score' | 'stars' | 'completed'> {
    let weightedQuality = 0;
    let totalPoints = 0;
    let requiredPassed = true;

    for (const region of input.regions) {
        const coverage =
            region.totalPixels > 0
                ? region.paintedPixels / region.totalPixels
                : 0;
        const colorAccuracy = Math.min(
            1,
            Math.max(
                0,
                1 - region.meanColorDistance / Math.sqrt(3 * 255 * 255),
            ),
        );
        const coveragePassed = coverage >= region.requiredCoverage;
        const colorPassed =
            region.paintedPixels > 0 &&
            region.meanColorDistance <= region.colorTolerance;
        const passed = coveragePassed && colorPassed;

        if (region.required && !passed) {
            requiredPassed = false;
        }

        if (!region.required) {
            continue;
        }

        const regionQuality =
            0.6 *
                Math.min(
                    coverage / Math.max(region.requiredCoverage, 0.0001),
                    1,
                ) +
            0.4 * colorAccuracy;
        weightedQuality += regionQuality * region.points;
        totalPoints += region.points;
    }

    const score =
        totalPoints > 0 ? Math.round((weightedQuality / totalPoints) * 100) : 0;
    const [oneStar, twoStar, threeStar] = input.starThresholds;
    let stars = 0;

    if (requiredPassed && score >= threeStar) {
        stars = 3;
    } else if (requiredPassed && score >= twoStar) {
        stars = 2;
    } else if (requiredPassed && score >= oneStar) {
        stars = 1;
    }

    return {
        score,
        stars,
        completed: requiredPassed,
    };
}

export const MAX_PLAYER_PALETTE_COLORS = 4;

export function clampPlayerPalette(palette: string[]): string[] {
    return palette.slice(0, MAX_PLAYER_PALETTE_COLORS);
}

export function paletteSelectOptions(
    palette: string[],
    current: string,
): string[] {
    const options = [...palette];
    const hasCurrent = options.some(
        (color) => color.toLowerCase() === current.toLowerCase(),
    );

    if (!hasCurrent) {
        options.push(current);
    }

    return options;
}

export function defaultShadingSettings() {
    return {
        allowUndo: true,
        allowEraser: true,
        allowHints: true,
        palette: ['#ef4444', '#eab308', '#22c55e', '#3b82f6'],
        brushSizes: [8, 16, 28, 40],
        defaultBrushSize: 16,
    };
}

export function defaultShadingRewards() {
    return {
        starThresholds: [70, 85, 95] as [number, number, number],
    };
}
