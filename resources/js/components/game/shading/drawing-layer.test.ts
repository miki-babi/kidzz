import { describe, expect, it } from 'vitest';
import {
    buildRegionOverlayBuffers,
    rasterizeClippedStrokeToImageData,
    rasterizeStrokesToImageData,
    regionKeyAtPoint,
    toBoundedShadingSummary,
} from '@/components/game/shading/drawing-layer';
import { sampleShadingDefinition } from '@/lib/shading/sample-definition';
import type { ValidationResult } from '@/types/shading';

function createMaskImageData(): ImageData {
    const data = new Uint8ClampedArray(64 * 64 * 4);

    for (let y = 0; y < 64; y += 1) {
        for (let x = 0; x < 64; x += 1) {
            const offset = (y * 64 + x) * 4;

            if (y < 32) {
                data[offset] = 1;
                data[offset + 1] = 0;
                data[offset + 2] = 0;
            } else {
                data[offset] = 0;
                data[offset + 1] = 1;
                data[offset + 2] = 0;
            }

            data[offset + 3] = 255;
        }
    }

    return {
        data,
        width: 64,
        height: 64,
        colorSpace: 'srgb',
    } as ImageData;
}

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

describe('region hit testing and clipped strokes', () => {
    it('resolves the region under a mask point', () => {
        const mask = createMaskImageData();

        expect(
            regionKeyAtPoint(mask, sampleShadingDefinition.regions, {
                x: 8,
                y: 8,
            }),
        ).toBe('sky');
        expect(
            regionKeyAtPoint(mask, sampleShadingDefinition.regions, {
                x: 8,
                y: 40,
            }),
        ).toBe('grass');
    });

    it('builds a white fill and traced border for the selected region', () => {
        const mask = createMaskImageData();
        const overlay = buildRegionOverlayBuffers(
            mask,
            sampleShadingDefinition.regions[0],
            { borderThickness: 2 },
        );

        const interior = (16 * 64 + 32) * 4;
        const edge = (31 * 64 + 32) * 4;
        const outside = (40 * 64 + 32) * 4;

        expect(overlay.fill[interior]).toBe(255);
        expect(overlay.fill[interior + 1]).toBe(255);
        expect(overlay.fill[interior + 2]).toBe(255);
        expect(overlay.fill[interior + 3]).toBe(255);
        expect(overlay.fill[outside + 3]).toBe(0);

        expect(overlay.border[edge + 3]).toBe(255);
        expect(overlay.border[interior + 3]).toBe(0);
        expect(overlay.border[outside + 3]).toBe(0);
    });

    it('thickens the border inward and supports a black border color', () => {
        const mask = createMaskImageData();
        const overlay = buildRegionOverlayBuffers(
            mask,
            sampleShadingDefinition.regions[0],
            {
                borderColor: { r: 0, g: 0, b: 0 },
                borderThickness: 4,
            },
        );

        const edge = (31 * 64 + 32) * 4;
        const inward = (28 * 64 + 32) * 4;
        const deepInterior = (16 * 64 + 32) * 4;
        const outside = (40 * 64 + 32) * 4;

        expect(overlay.border[edge]).toBe(0);
        expect(overlay.border[edge + 1]).toBe(0);
        expect(overlay.border[edge + 2]).toBe(0);
        expect(overlay.border[edge + 3]).toBe(255);
        expect(overlay.border[inward + 3]).toBe(255);
        expect(overlay.border[deepInterior + 3]).toBe(0);
        expect(overlay.border[outside + 3]).toBe(0);
    });

    it('clips painted strokes to the selected region mask', () => {
        if (typeof document === 'undefined') {
            return;
        }

        const mask = createMaskImageData();
        const image = rasterizeStrokesToImageData(
            64,
            64,
            [
                {
                    id: 'stroke-1',
                    tool: 'brush',
                    color: '#3b82f6',
                    brushSize: 20,
                    regionKey: 'sky',
                    points: [
                        { x: 32, y: 28 },
                        { x: 32, y: 40 },
                    ],
                },
            ],
            {
                mask,
                regions: sampleShadingDefinition.regions,
            },
        );

        const skyOffset = (16 * 64 + 32) * 4;
        const grassOffset = (40 * 64 + 32) * 4;

        expect(image.data[skyOffset + 3]).toBeGreaterThan(0);
        expect(image.data[grassOffset + 3]).toBe(0);
    });

    it('clips a large edge brush so paint cannot leave the region mask', () => {
        if (typeof document === 'undefined') {
            return;
        }

        const mask = createMaskImageData();
        const region = sampleShadingDefinition.regions[0];
        const image = rasterizeClippedStrokeToImageData(
            64,
            64,
            {
                id: 'edge-brush',
                tool: 'brush',
                color: '#ef4444',
                brushSize: 24,
                regionKey: 'sky',
                points: [{ x: 32, y: 30 }],
            },
            mask,
            region,
        );

        const insideNearEdge = (30 * 64 + 32) * 4;
        const outsideInGrass = (40 * 64 + 32) * 4;

        expect(image.data[insideNearEdge + 3]).toBeGreaterThan(0);
        expect(image.data[outsideInGrass + 3]).toBe(0);
    });
});
