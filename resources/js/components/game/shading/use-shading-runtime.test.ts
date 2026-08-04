import { describe, expect, it } from 'vitest';
import {
    drawingReducer,
    PLAYER_BRUSH_SIZE,
    type DrawingState,
} from '@/components/game/shading/use-shading-runtime';
import type { ShadingStroke } from '@/components/game/shading/drawing-layer';
import { resolveHintRegionKey } from '@/components/game/shading/drawing-layer';

const emptyState: DrawingState = {
    strokes: [],
    activeStroke: null,
    redoStack: [],
    undoableCount: 0,
};

function stroke(
    id: string,
    regionKey: string,
    points = [
        { x: 1, y: 1 },
        { x: 2, y: 2 },
    ],
): ShadingStroke {
    return {
        id,
        tool: 'brush',
        color: '#ef4444',
        brushSize: PLAYER_BRUSH_SIZE,
        regionKey,
        points,
    };
}

describe('player brush size', () => {
    it('is fixed at 28px for gameplay', () => {
        expect(PLAYER_BRUSH_SIZE).toBe(28);
    });
});

describe('drawingReducer region switching', () => {
    it('commits the previous active stroke when starting a new one', () => {
        const regionA = stroke('a', 'left-eye');
        const regionB = stroke('b', 'right-eye');

        const withActiveA = drawingReducer(emptyState, {
            type: 'start',
            stroke: regionA,
        });

        expect(withActiveA.activeStroke).toEqual(regionA);
        expect(withActiveA.strokes).toEqual([]);

        const switched = drawingReducer(withActiveA, {
            type: 'start',
            stroke: regionB,
        });

        expect(switched.strokes).toEqual([regionA]);
        expect(switched.activeStroke).toEqual(regionB);
        expect(switched.undoableCount).toBe(1);
        expect(switched.redoStack).toEqual([]);
    });

    it('does not duplicate when starting without a pending active stroke', () => {
        const regionA = stroke('a', 'left-eye');
        const alreadyCommitted: DrawingState = {
            strokes: [regionA],
            activeStroke: null,
            redoStack: [],
            undoableCount: 1,
        };
        const regionB = stroke('b', 'right-eye');

        const next = drawingReducer(alreadyCommitted, {
            type: 'start',
            stroke: regionB,
        });

        expect(next.strokes).toEqual([regionA]);
        expect(next.activeStroke).toEqual(regionB);
        expect(next.undoableCount).toBe(1);
    });
});

describe('drawingReducer removeIds', () => {
    it('removes demo strokes while keeping kid strokes', () => {
        const kid = stroke('kid', 'face');
        const demo = stroke('demo', 'face');
        const state: DrawingState = {
            strokes: [kid, demo],
            activeStroke: null,
            redoStack: [],
            undoableCount: 2,
        };

        const next = drawingReducer(state, {
            type: 'removeIds',
            ids: ['demo'],
        });

        expect(next.strokes).toEqual([kid]);
        expect(next.undoableCount).toBe(1);
    });
});

describe('resolveHintRegionKey', () => {
    const regions = [
        {
            key: 'optional',
            name: 'Optional',
            required: false,
        },
        {
            key: 'required',
            name: 'Required',
            required: true,
        },
    ] as const;

    it('prefers a failed validation region', () => {
        expect(
            resolveHintRegionKey(regions as never, [
                { regionKey: 'optional', passed: false },
                { regionKey: 'required', passed: true },
            ]),
        ).toBe('optional');
    });

    it('falls back to the first required region', () => {
        expect(resolveHintRegionKey(regions as never, null)).toBe('required');
    });
});
