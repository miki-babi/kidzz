import {
    colorQualityFromMeanDistance,
    euclideanRgbDistance,
    hexToRgb,
    packedToRgb,
    rgbToPacked,
} from '@/lib/shading/colors';
import type {
    RegionPixelAggregate,
    ShadingDefinitionRegion,
    ShadingRewards,
    ValidationResult,
} from '@/types/shading';

export type IndexedMask = {
    width: number;
    height: number;
    /** Packed RGB per pixel; 0 means no region. */
    regionPacked: Uint32Array;
    /** Region key id per pixel; 0 means none. */
    regionIds: Uint16Array;
    keyById: string[];
    idByKey: Map<string, number>;
};

export function indexMask(
    maskRgba: Uint8ClampedArray | Uint8Array,
    width: number,
    height: number,
    regions: ShadingDefinitionRegion[],
): IndexedMask {
    const pixelCount = width * height;
    const regionPacked = new Uint32Array(pixelCount);
    const regionIds = new Uint16Array(pixelCount);
    const keyById: string[] = [''];
    const idByKey = new Map<string, number>();
    const packedToId = new Map<number, number>();

    regions.forEach((region, index) => {
        const id = index + 1;
        keyById[id] = region.key;
        idByKey.set(region.key, id);
        packedToId.set(rgbToPacked(hexToRgb(region.maskColor)), id);
    });

    for (let i = 0; i < pixelCount; i += 1) {
        const offset = i * 4;
        const alpha = maskRgba[offset + 3] ?? 0;

        if (alpha < 128) {
            continue;
        }

        const packed = rgbToPacked({
            r: maskRgba[offset] ?? 0,
            g: maskRgba[offset + 1] ?? 0,
            b: maskRgba[offset + 2] ?? 0,
        });

        const id = packedToId.get(packed);

        if (id === undefined) {
            continue;
        }

        regionPacked[i] = packed;
        regionIds[i] = id;
    }

    return {
        width,
        height,
        regionPacked,
        regionIds,
        keyById,
        idByKey,
    };
}

export function validateDrawing(
    indexedMask: IndexedMask,
    drawingRgba: Uint8ClampedArray | Uint8Array,
    regions: ShadingDefinitionRegion[],
    rewards: ShadingRewards,
): ValidationResult {
    const aggregates = new Map<
        string,
        {
            paintedPixels: number;
            sumDistance: number;
            totalPixels: number;
            region: ShadingDefinitionRegion;
        }
    >();

    for (const region of regions) {
        aggregates.set(region.key, {
            paintedPixels: 0,
            sumDistance: 0,
            totalPixels: region.pixelCount,
            region,
        });
    }

    let outsidePaintedPixels = 0;
    let totalPaintedPixels = 0;
    const pixelCount = indexedMask.width * indexedMask.height;

    for (let i = 0; i < pixelCount; i += 1) {
        const offset = i * 4;
        const alpha = drawingRgba[offset + 3] ?? 0;

        if (alpha < 128) {
            continue;
        }

        totalPaintedPixels += 1;
        const regionId = indexedMask.regionIds[i] ?? 0;

        if (regionId === 0) {
            outsidePaintedPixels += 1;
            continue;
        }

        const key = indexedMask.keyById[regionId];
        const entry = aggregates.get(key);

        if (!entry) {
            outsidePaintedPixels += 1;
            continue;
        }

        const painted = {
            r: drawingRgba[offset] ?? 0,
            g: drawingRgba[offset + 1] ?? 0,
            b: drawingRgba[offset + 2] ?? 0,
        };
        const target = hexToRgb(entry.region.targetColor);
        entry.paintedPixels += 1;
        entry.sumDistance += euclideanRgbDistance(painted, target);
    }

    const regionResults: RegionPixelAggregate[] = [];
    let weightedQuality = 0;
    let totalPoints = 0;
    let requiredPassed = true;
    let coverageSum = 0;
    let colorSum = 0;
    let coverageCount = 0;

    for (const region of regions) {
        const entry = aggregates.get(region.key)!;
        const coverage =
            entry.totalPixels > 0 ? entry.paintedPixels / entry.totalPixels : 0;
        const meanColorDistance =
            entry.paintedPixels > 0
                ? entry.sumDistance / entry.paintedPixels
                : Number.POSITIVE_INFINITY;
        const colorAccuracy =
            entry.paintedPixels > 0
                ? colorQualityFromMeanDistance(meanColorDistance)
                : 0;
        const coveragePassed = coverage >= region.requiredCoverage;
        const colorPassed =
            entry.paintedPixels > 0 &&
            meanColorDistance <= region.colorTolerance;
        const passed = coveragePassed && colorPassed;

        if (region.required && !passed) {
            requiredPassed = false;
        }

        if (region.required) {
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

        coverageSum += coverage;
        colorSum += colorAccuracy;
        coverageCount += 1;

        regionResults.push({
            regionKey: region.key,
            paintedPixels: entry.paintedPixels,
            totalPixels: entry.totalPixels,
            coverage,
            meanColorDistance: Number.isFinite(meanColorDistance)
                ? meanColorDistance
                : 0,
            colorAccuracy,
            coveragePassed,
            colorPassed,
            passed,
        });
    }

    const score =
        totalPoints > 0 ? Math.round((weightedQuality / totalPoints) * 100) : 0;
    const [oneStar, twoStar, threeStar] = rewards.starThresholds;
    let stars = 0;

    if (requiredPassed && score >= threeStar) {
        stars = 3;
    } else if (requiredPassed && score >= twoStar) {
        stars = 2;
    } else if (requiredPassed && score >= oneStar) {
        stars = 1;
    }

    return {
        regions: regionResults,
        score,
        stars,
        completed: requiredPassed,
        overallCoverage: coverageCount > 0 ? coverageSum / coverageCount : 0,
        overallColorAccuracy: coverageCount > 0 ? colorSum / coverageCount : 0,
        outOfBoundsPercentage:
            totalPaintedPixels > 0
                ? outsidePaintedPixels / totalPaintedPixels
                : 0,
        outsidePaintedPixels,
        totalPaintedPixels,
    };
}

export function unpackMaskPreview(indexedMask: IndexedMask): Uint8ClampedArray {
    const rgba = new Uint8ClampedArray(
        indexedMask.width * indexedMask.height * 4,
    );

    for (let i = 0; i < indexedMask.regionIds.length; i += 1) {
        const packed = indexedMask.regionPacked[i] ?? 0;

        if (packed === 0) {
            continue;
        }

        const rgb = packedToRgb(packed);
        const offset = i * 4;
        rgba[offset] = rgb.r;
        rgba[offset + 1] = rgb.g;
        rgba[offset + 2] = rgb.b;
        rgba[offset + 3] = 255;
    }

    return rgba;
}
