import type { Point } from '@/types/shading';

export type StageTransform = {
    scale: number;
    offsetX: number;
    offsetY: number;
};

export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 16;

export function clampZoom(scale: number): number {
    return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, scale));
}

export function screenToNative(
    screen: Point,
    transform: StageTransform,
): Point {
    return {
        x: (screen.x - transform.offsetX) / transform.scale,
        y: (screen.y - transform.offsetY) / transform.scale,
    };
}

export function nativeToScreen(
    native: Point,
    transform: StageTransform,
): Point {
    return {
        x: native.x * transform.scale + transform.offsetX,
        y: native.y * transform.scale + transform.offsetY,
    };
}

export function zoomAtPointer(
    transform: StageTransform,
    pointerScreen: Point,
    nextScale: number,
): StageTransform {
    const scale = clampZoom(nextScale);
    const native = screenToNative(pointerScreen, transform);

    return {
        scale,
        offsetX: pointerScreen.x - native.x * scale,
        offsetY: pointerScreen.y - native.y * scale,
    };
}

export function simplifyPolyline(points: Point[], tolerance = 1.5): Point[] {
    if (points.length <= 2) {
        return points;
    }

    const sqTolerance = tolerance * tolerance;

    const getSqSegDist = (p: Point, p1: Point, p2: Point): number => {
        let x = p1.x;
        let y = p1.y;
        let dx = p2.x - x;
        let dy = p2.y - y;

        if (dx !== 0 || dy !== 0) {
            const t = ((p.x - x) * dx + (p.y - y) * dy) / (dx * dx + dy * dy);

            if (t > 1) {
                x = p2.x;
                y = p2.y;
            } else if (t > 0) {
                x += dx * t;
                y += dy * t;
            }
        }

        dx = p.x - x;
        dy = p.y - y;

        return dx * dx + dy * dy;
    };

    const simplifyDPStep = (
        pts: Point[],
        first: number,
        last: number,
        result: Point[],
    ): void => {
        let maxSqDist = sqTolerance;
        let index = -1;

        for (let i = first + 1; i < last; i += 1) {
            const sqDist = getSqSegDist(pts[i], pts[first], pts[last]);

            if (sqDist > maxSqDist) {
                index = i;
                maxSqDist = sqDist;
            }
        }

        if (index > -1) {
            if (index - first > 1) {
                simplifyDPStep(pts, first, index, result);
            }

            result.push(pts[index]);

            if (last - index > 1) {
                simplifyDPStep(pts, index, last, result);
            }
        }
    };

    const last = points.length - 1;
    const result: Point[] = [points[0]];
    simplifyDPStep(points, 0, last, result);
    result.push(points[last]);

    return result;
}

export function clampPointToCanvas(
    point: Point,
    width: number,
    height: number,
): Point {
    return {
        x: Math.min(width - 1, Math.max(0, point.x)),
        y: Math.min(height - 1, Math.max(0, point.y)),
    };
}
