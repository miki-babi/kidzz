import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ShadingStroke } from '@/components/game/shading/drawing-layer';
import {
    clearShadingStrokes,
    loadShadingStrokes,
    saveShadingStrokes,
    shadingStrokeAutosaveKey,
} from '@/lib/shading/stroke-autosave';

const sampleStroke: ShadingStroke = {
    id: 'stroke-1',
    tool: 'brush',
    color: '#ef4444',
    brushSize: 16,
    regionKey: 'eye',
    points: [
        { x: 10, y: 12 },
        { x: 14, y: 18 },
    ],
};

function installMemoryLocalStorage(): Map<string, string> {
    const store = new Map<string, string>();

    const localStorageMock = {
        getItem: (key: string): string | null => store.get(key) ?? null,
        setItem: (key: string, value: string): void => {
            store.set(key, value);
        },
        removeItem: (key: string): void => {
            store.delete(key);
        },
        clear: (): void => {
            store.clear();
        },
    };

    vi.stubGlobal('window', { localStorage: localStorageMock });
    vi.stubGlobal('localStorage', localStorageMock);

    return store;
}

describe('shading stroke autosave', () => {
    let store: Map<string, string>;

    beforeEach(() => {
        store = installMemoryLocalStorage();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('builds a stable storage key from the route and game version', () => {
        expect(shadingStrokeAutosaveKey('happy-face', 42)).toBe(
            'lifeline:shading-strokes:happy-face:v42',
        );
        expect(shadingStrokeAutosaveKey('happy-face')).toBe(
            'lifeline:shading-strokes:happy-face:vunknown',
        );
    });

    it('saves and restores valid brush strokes', () => {
        const key = shadingStrokeAutosaveKey('happy-face', 7);

        saveShadingStrokes(key, [sampleStroke], 7);

        expect(loadShadingStrokes(key, 7)).toEqual([sampleStroke]);
    });

    it('clears storage when saving an empty stroke list', () => {
        const key = shadingStrokeAutosaveKey('happy-face', 7);
        saveShadingStrokes(key, [sampleStroke], 7);
        saveShadingStrokes(key, [], 7);

        expect(store.has(key)).toBe(false);
        expect(loadShadingStrokes(key, 7)).toEqual([]);
    });

    it('discards strokes saved for a different game version', () => {
        const key = shadingStrokeAutosaveKey('happy-face', 7);
        saveShadingStrokes(key, [sampleStroke], 7);

        expect(loadShadingStrokes(key, 8)).toEqual([]);
        expect(store.has(key)).toBe(false);
    });

    it('ignores corrupt payloads', () => {
        const key = shadingStrokeAutosaveKey('happy-face', 7);
        store.set(key, '{not-json');

        expect(loadShadingStrokes(key, 7)).toEqual([]);
        expect(store.has(key)).toBe(false);
    });

    it('filters out invalid strokes inside an otherwise valid payload', () => {
        const key = shadingStrokeAutosaveKey('happy-face', 7);
        store.set(
            key,
            JSON.stringify({
                gameVersionId: 7,
                savedAt: new Date().toISOString(),
                strokes: [
                    sampleStroke,
                    { id: 'bad', tool: 'brush', points: [] },
                ],
            }),
        );

        expect(loadShadingStrokes(key, 7)).toEqual([sampleStroke]);
    });

    it('clearShadingStrokes removes the key', () => {
        const key = shadingStrokeAutosaveKey('happy-face', 7);
        saveShadingStrokes(key, [sampleStroke], 7);
        clearShadingStrokes(key);

        expect(store.has(key)).toBe(false);
    });

    it('survives localStorage write failures', () => {
        const key = shadingStrokeAutosaveKey('happy-face', 7);
        window.localStorage.setItem = () => {
            throw new Error('quota exceeded');
        };

        expect(() =>
            saveShadingStrokes(key, [sampleStroke], 7),
        ).not.toThrow();
    });
});
