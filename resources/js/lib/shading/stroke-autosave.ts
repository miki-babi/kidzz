import type { ShadingStroke } from '@/components/game/shading/drawing-layer';
import type { Point } from '@/types/shading';

const STORAGE_PREFIX = 'lifeline:shading-strokes:';

export type ShadingStrokeAutosavePayload = {
    gameVersionId: number | null;
    savedAt: string;
    strokes: ShadingStroke[];
};

export function shadingStrokeAutosaveKey(
    gameRoutePath: string,
    gameVersionId?: number | null,
): string {
    const versionPart =
        typeof gameVersionId === 'number' && Number.isFinite(gameVersionId)
            ? String(gameVersionId)
            : 'unknown';

    return `${STORAGE_PREFIX}${gameRoutePath}:v${versionPart}`;
}

function isPoint(value: unknown): value is Point {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const point = value as Record<string, unknown>;

    return (
        typeof point.x === 'number' &&
        Number.isFinite(point.x) &&
        typeof point.y === 'number' &&
        Number.isFinite(point.y)
    );
}

function isStroke(value: unknown): value is ShadingStroke {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const stroke = value as Record<string, unknown>;

    return (
        typeof stroke.id === 'string' &&
        stroke.id.length > 0 &&
        (stroke.tool === 'brush' || stroke.tool === 'eraser') &&
        typeof stroke.color === 'string' &&
        typeof stroke.brushSize === 'number' &&
        Number.isFinite(stroke.brushSize) &&
        stroke.brushSize > 0 &&
        typeof stroke.regionKey === 'string' &&
        stroke.regionKey.length > 0 &&
        Array.isArray(stroke.points) &&
        stroke.points.length > 0 &&
        stroke.points.every(isPoint)
    );
}

export function saveShadingStrokes(
    storageKey: string,
    strokes: ShadingStroke[],
    gameVersionId?: number | null,
): void {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        if (strokes.length === 0) {
            window.localStorage.removeItem(storageKey);

            return;
        }

        const payload: ShadingStrokeAutosavePayload = {
            gameVersionId:
                typeof gameVersionId === 'number' &&
                Number.isFinite(gameVersionId)
                    ? gameVersionId
                    : null,
            savedAt: new Date().toISOString(),
            strokes,
        };

        window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
        // Quota or private-mode failures should never break painting.
    }
}

export function loadShadingStrokes(
    storageKey: string,
    expectedGameVersionId?: number | null,
): ShadingStroke[] {
    if (typeof window === 'undefined') {
        return [];
    }

    const raw = window.localStorage.getItem(storageKey);

    if (!raw) {
        return [];
    }

    try {
        const parsed = JSON.parse(raw) as unknown;

        if (typeof parsed !== 'object' || parsed === null) {
            window.localStorage.removeItem(storageKey);

            return [];
        }

        const payload = parsed as Record<string, unknown>;
        const storedVersion = payload.gameVersionId;

        if (
            typeof expectedGameVersionId === 'number' &&
            Number.isFinite(expectedGameVersionId) &&
            storedVersion !== expectedGameVersionId
        ) {
            window.localStorage.removeItem(storageKey);

            return [];
        }

        if (!Array.isArray(payload.strokes)) {
            window.localStorage.removeItem(storageKey);

            return [];
        }

        const strokes = payload.strokes.filter(isStroke);

        if (strokes.length === 0) {
            window.localStorage.removeItem(storageKey);

            return [];
        }

        return strokes;
    } catch {
        window.localStorage.removeItem(storageKey);

        return [];
    }
}

export function clearShadingStrokes(storageKey: string): void {
    if (typeof window === 'undefined') {
        return;
    }

    window.localStorage.removeItem(storageKey);
}
