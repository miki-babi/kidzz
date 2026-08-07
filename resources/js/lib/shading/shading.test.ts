import { describe, expect, it } from 'vitest';
import {
    allocateMaskColors,
    colorQualityFromMeanDistance,
    euclideanRgbDistance,
    hexToRgb,
    normalizeHex,
    rgbToHex,
} from '@/lib/shading/colors';
import { clampZoom, screenToNative, zoomAtPointer } from '@/lib/shading/coords';
import { generateExactMask, inspectExactMask } from '@/lib/shading/mask';
import { scoreFromFrontendAggregates, paletteSelectOptions } from '@/lib/shading/scoring';
import { indexMask, validateDrawing } from '@/lib/shading/validation';

describe('shading colors', () => {
    it('normalizes short and long hex colors', () => {
        expect(normalizeHex('#abc')).toBe('#aabbcc');
        expect(normalizeHex('#A1B2C3')).toBe('#a1b2c3');
    });

    it('rejects missing hex colors with a clear error', () => {
        expect(() => normalizeHex(undefined as unknown as string)).toThrow(
            /Invalid hex color/,
        );
    });

    it('round-trips rgb and hex', () => {
        expect(rgbToHex(hexToRgb('#ff8800'))).toBe('#ff8800');
    });

    it('allocates unique mask colors', () => {
        const colors = allocateMaskColors(8);
        expect(new Set(colors).size).toBe(8);
        expect(colors.every((color) => color !== '#000000')).toBe(true);
    });

    it('computes color quality from mean distance', () => {
        expect(colorQualityFromMeanDistance(0)).toBe(1);
        expect(
            colorQualityFromMeanDistance(
                euclideanRgbDistance(
                    { r: 0, g: 0, b: 0 },
                    { r: 255, g: 255, b: 255 },
                ),
            ),
        ).toBeCloseTo(0, 5);
    });
});

describe('shading coords', () => {
    it('clamps zoom and maps screen to native', () => {
        expect(clampZoom(0.01)).toBe(0.25);
        expect(clampZoom(100)).toBe(16);

        const native = screenToNative(
            { x: 120, y: 80 },
            { scale: 2, offsetX: 20, offsetY: 10 },
        );
        expect(native).toEqual({ x: 50, y: 35 });
    });

    it('zooms around a pointer', () => {
        const next = zoomAtPointer(
            { scale: 1, offsetX: 0, offsetY: 0 },
            { x: 100, y: 50 },
            2,
        );
        expect(next.scale).toBe(2);
        expect(screenToNative({ x: 100, y: 50 }, next)).toEqual({
            x: 100,
            y: 50,
        });
    });
});

describe('mask generation and validation', () => {
    it('generates exact non-overlapping region colors', () => {
        const mask = generateExactMask(4, 4, [
            {
                key: 'left',
                maskColor: '#010000',
                commands: [
                    {
                        type: 'polygon',
                        points: [
                            { x: 0, y: 0 },
                            { x: 2, y: 0 },
                            { x: 2, y: 4 },
                            { x: 0, y: 4 },
                        ],
                    },
                ],
            },
            {
                key: 'right',
                maskColor: '#000100',
                commands: [
                    {
                        type: 'polygon',
                        points: [
                            { x: 2, y: 0 },
                            { x: 4, y: 0 },
                            { x: 4, y: 4 },
                            { x: 2, y: 4 },
                        ],
                    },
                ],
            },
        ]);

        expect(mask.overlaps).toEqual([]);
        expect(mask.regionPixelCounts.left).toBe(8);
        expect(mask.regionPixelCounts.right).toBe(8);
        expect(mask.rgba[0]).toBe(1);
        expect(mask.rgba[3]).toBe(255);
    });

    it('rejects overlaps instead of blending colors', () => {
        const mask = generateExactMask(2, 2, [
            {
                key: 'a',
                maskColor: '#010000',
                commands: [
                    {
                        type: 'polygon',
                        points: [
                            { x: 0, y: 0 },
                            { x: 2, y: 0 },
                            { x: 2, y: 2 },
                            { x: 0, y: 2 },
                        ],
                    },
                ],
            },
            {
                key: 'b',
                maskColor: '#000100',
                commands: [
                    {
                        type: 'polygon',
                        points: [
                            { x: 0, y: 0 },
                            { x: 2, y: 0 },
                            { x: 2, y: 2 },
                            { x: 0, y: 2 },
                        ],
                    },
                ],
            },
        ]);

        expect(mask.overlaps[0]?.pixelCount).toBe(4);
        expect(mask.regionPixelCounts.b).toBe(0);
    });

    it('computes exact region bounds for draft previews', () => {
        const rgba = new Uint8ClampedArray(4 * 4 * 4);

        for (const [x, y] of [
            [1, 1],
            [2, 1],
            [1, 2],
            [2, 2],
        ]) {
            const offset = (y * 4 + x) * 4;
            rgba[offset] = 1;
            rgba[offset + 3] = 255;
        }

        const result = inspectExactMask(rgba, 4, 4, [
            { key: 'body', maskColor: '#010000' },
        ]);

        expect(result.body).toEqual({
            pixelCount: 4,
            bounds: { minX: 1, minY: 1, maxX: 2, maxY: 2 },
        });
    });

    it('scores coverage and color accurately', () => {
        const regions = [
            {
                key: 'body',
                name: 'Body',
                maskColor: '#010000',
                targetColor: '#ff0000',
                required: true,
                requiredCoverage: 0.8,
                colorTolerance: 40,
                hint: null,
                points: 10,
                sortOrder: 0,
                pixelCount: 4,
                bounds: { minX: 0, minY: 0, maxX: 1, maxY: 1 },
            },
        ];

        const maskRgba = new Uint8ClampedArray(2 * 2 * 4);

        for (let i = 0; i < 4; i += 1) {
            const offset = i * 4;
            maskRgba[offset] = 1;
            maskRgba[offset + 3] = 255;
        }

        const drawing = new Uint8ClampedArray(2 * 2 * 4);

        for (let i = 0; i < 4; i += 1) {
            const offset = i * 4;
            drawing[offset] = 255;
            drawing[offset + 3] = 255;
        }

        const result = validateDrawing(
            indexMask(maskRgba, 2, 2, regions),
            drawing,
            regions,
            { starThresholds: [70, 85, 95] },
        );

        expect(result.completed).toBe(true);
        expect(result.score).toBe(100);
        expect(result.stars).toBe(3);
        expect(result.regions[0]?.coverage).toBe(1);
    });

    it('computes a pass result entirely on the frontend', () => {
        const result = scoreFromFrontendAggregates({
            regions: [
                {
                    required: true,
                    points: 10,
                    requiredCoverage: 0.8,
                    colorTolerance: 30,
                    paintedPixels: 8,
                    totalPixels: 10,
                    meanColorDistance: 0,
                },
            ],
            starThresholds: [70, 85, 95],
        });

        expect(result.completed).toBe(true);
        expect(result.score).toBe(100);
        expect(result.stars).toBe(3);
    });
});

describe('paletteSelectOptions', () => {
    it('returns the palette when the current color is already included', () => {
        expect(
            paletteSelectOptions(
                ['#ef4444', '#22c55e'],
                '#EF4444',
            ),
        ).toEqual(['#ef4444', '#22c55e']);
    });

    it('appends an orphan current color that is not in the palette', () => {
        expect(
            paletteSelectOptions(
                ['#ef4444', '#22c55e'],
                '#111827',
            ),
        ).toEqual(['#ef4444', '#22c55e', '#111827']);
    });
});
