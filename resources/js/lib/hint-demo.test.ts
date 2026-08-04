import { describe, expect, it } from 'vitest';
import {
    animateTween,
    createHintDemoController,
    easeInOutCubic,
    ghostPolylinePoints,
    lerp,
    lerpPoint,
    runMatchingDragDemo,
    waitMs,
} from '@/lib/hint-demo';

describe('hint-demo helpers', () => {
    it('lerps scalars and points', () => {
        expect(lerp(0, 10, 0.5)).toBe(5);
        expect(lerpPoint({ x: 0, y: 0 }, { x: 10, y: 20 }, 0.5)).toEqual({
            x: 5,
            y: 10,
        });
    });

    it('eases midpoints toward the center', () => {
        expect(easeInOutCubic(0)).toBe(0);
        expect(easeInOutCubic(1)).toBe(1);
        expect(easeInOutCubic(0.5)).toBe(0.5);
    });

    it('runs a tween to completion', async () => {
        const updates: number[] = [];
        const handle = animateTween({
            durationMs: 40,
            onUpdate: (progress) => {
                updates.push(progress);
            },
        });

        await handle.finished;

        expect(updates.length).toBeGreaterThan(0);
        expect(updates.at(-1)).toBe(1);
    });

    it('cancels a wait and a tracked controller', async () => {
        const controller = createHintDemoController();
        const wait = controller.wait(10_000);
        const tween = controller.tween({
            durationMs: 10_000,
            onUpdate: () => {},
        });

        controller.cancelAll();

        await expect(wait.finished).resolves.toBeUndefined();
        await expect(tween.finished).resolves.toBeUndefined();
    });

    it('cancels waitMs immediately', async () => {
        const handle = waitMs(10_000);
        handle.cancel();
        await expect(handle.finished).resolves.toBeUndefined();
    });

    it('builds ghost polyline points', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 10, y: 0 },
            { x: 20, y: 5 },
        ];

        expect(ghostPolylinePoints(points, 2)).toBe('0,0 10,0');
        expect(ghostPolylinePoints(points, 0)).toBe('');
        expect(ghostPolylinePoints(points, 99)).toBe('0,0 10,0 20,5');
    });
});

describe('runMatchingDragDemo', () => {
    it('animates then highlights without advancing game state', async () => {
        const frames: Array<{ x: number; y: number }> = [];
        const highlights: boolean[] = [];
        const controller = createHintDemoController();

        await runMatchingDragDemo({
            getSourceRect: () =>
                ({
                    left: 0,
                    top: 0,
                    width: 40,
                    height: 40,
                    right: 40,
                    bottom: 40,
                    x: 0,
                    y: 0,
                    toJSON: () => ({}),
                }) as DOMRect,
            getTargetRect: () =>
                ({
                    left: 100,
                    top: 0,
                    width: 40,
                    height: 40,
                    right: 140,
                    bottom: 40,
                    x: 100,
                    y: 0,
                    toJSON: () => ({}),
                }) as DOMRect,
            onFrame: (overlay) => {
                frames.push(overlay.position);
            },
            onHighlight: (active) => {
                highlights.push(active);
            },
            controller,
            durationMs: 30,
            holdMs: 10,
        });

        expect(frames.length).toBeGreaterThan(1);
        expect(frames[0]).toEqual({ x: 20, y: 20 });
        expect(frames.at(-1)).toEqual({ x: 120, y: 20 });
        expect(highlights).toEqual([true, false]);
    });

    it('no-ops when rects are missing', async () => {
        const frames: unknown[] = [];
        const highlights: boolean[] = [];
        const controller = createHintDemoController();

        await runMatchingDragDemo({
            getSourceRect: () => null,
            getTargetRect: () => null,
            onFrame: (overlay) => {
                frames.push(overlay);
            },
            onHighlight: (active) => {
                highlights.push(active);
            },
            controller,
        });

        expect(frames).toEqual([]);
        expect(highlights).toEqual([]);
    });
});
