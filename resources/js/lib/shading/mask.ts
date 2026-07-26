import { hexToRgb, rgbToPacked } from '@/lib/shading/colors';
import type { Point, RegionCommand } from '@/types/shading';

export type MaskOverlap = {
    regionA: string;
    regionB: string;
    pixelCount: number;
};

export type GeneratedMask = {
    width: number;
    height: number;
    rgba: Uint8ClampedArray;
    overlaps: MaskOverlap[];
    regionPixelCounts: Record<string, number>;
};

export type MaskColorBounds = {
    pixelCount: number;
    bounds: {
        minX: number;
        minY: number;
        maxX: number;
        maxY: number;
    };
};

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

function fillPolygon(
    alpha: Uint8Array,
    width: number,
    height: number,
    points: Point[],
): void {
    if (points.length < 3) {
        return;
    }

    let minX = width - 1;
    let maxX = 0;
    let minY = height - 1;
    let maxY = 0;

    for (const point of points) {
        minX = Math.min(minX, Math.floor(point.x));
        maxX = Math.max(maxX, Math.ceil(point.x));
        minY = Math.min(minY, Math.floor(point.y));
        maxY = Math.max(maxY, Math.ceil(point.y));
    }

    minX = clamp(minX, 0, width - 1);
    maxX = clamp(maxX, 0, width - 1);
    minY = clamp(minY, 0, height - 1);
    maxY = clamp(maxY, 0, height - 1);

    for (let y = minY; y <= maxY; y += 1) {
        for (let x = minX; x <= maxX; x += 1) {
            if (pointInPolygon({ x: x + 0.5, y: y + 0.5 }, points)) {
                alpha[y * width + x] = 255;
            }
        }
    }
}

function stampCircle(
    alpha: Uint8Array,
    width: number,
    height: number,
    cx: number,
    cy: number,
    radius: number,
    value: number,
): void {
    const r = Math.max(0.5, radius);
    const minX = clamp(Math.floor(cx - r), 0, width - 1);
    const maxX = clamp(Math.ceil(cx + r), 0, width - 1);
    const minY = clamp(Math.floor(cy - r), 0, height - 1);
    const maxY = clamp(Math.ceil(cy + r), 0, height - 1);
    const r2 = r * r;

    for (let y = minY; y <= maxY; y += 1) {
        for (let x = minX; x <= maxX; x += 1) {
            const dx = x + 0.5 - cx;
            const dy = y + 0.5 - cy;

            if (dx * dx + dy * dy <= r2) {
                alpha[y * width + x] = value;
            }
        }
    }
}

function drawStroke(
    alpha: Uint8Array,
    width: number,
    height: number,
    points: Point[],
    brushSize: number,
    erase: boolean,
): void {
    if (points.length === 0) {
        return;
    }

    const radius = brushSize / 2;
    const value = erase ? 0 : 255;

    stampCircle(alpha, width, height, points[0].x, points[0].y, radius, value);

    for (let i = 1; i < points.length; i += 1) {
        const a = points[i - 1];
        const b = points[i];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distance = Math.hypot(dx, dy);
        const steps = Math.max(1, Math.ceil(distance));

        for (let step = 1; step <= steps; step += 1) {
            const t = step / steps;
            stampCircle(
                alpha,
                width,
                height,
                a.x + dx * t,
                a.y + dy * t,
                radius,
                value,
            );
        }
    }
}

function rasterizeRegionAlpha(
    width: number,
    height: number,
    commands: RegionCommand[],
): Uint8Array {
    const alpha = new Uint8Array(width * height);

    for (const command of commands) {
        if (command.type === 'polygon') {
            fillPolygon(alpha, width, height, command.points);
            continue;
        }

        drawStroke(
            alpha,
            width,
            height,
            command.points,
            command.brushSize,
            command.type === 'erase',
        );
    }

    return alpha;
}

export function generateExactMask(
    width: number,
    height: number,
    regions: Array<{
        key: string;
        maskColor: string;
        commands: RegionCommand[];
    }>,
): GeneratedMask {
    const rgba = new Uint8ClampedArray(width * height * 4);
    const owner = new Int16Array(width * height).fill(-1);
    const regionPixelCounts: Record<string, number> = {};
    const overlapMap = new Map<string, MaskOverlap>();

    regions.forEach((region, regionIndex) => {
        regionPixelCounts[region.key] = 0;
        const alpha = rasterizeRegionAlpha(width, height, region.commands);
        const rgb = hexToRgb(region.maskColor);

        for (let i = 0; i < alpha.length; i += 1) {
            if (alpha[i] === 0) {
                continue;
            }

            const existing = owner[i] ?? -1;

            if (existing >= 0 && existing !== regionIndex) {
                const otherKey = regions[existing]?.key ?? 'unknown';
                const pairKey =
                    otherKey < region.key
                        ? `${otherKey}::${region.key}`
                        : `${region.key}::${otherKey}`;
                const existingOverlap = overlapMap.get(pairKey);

                if (existingOverlap) {
                    existingOverlap.pixelCount += 1;
                } else {
                    overlapMap.set(pairKey, {
                        regionA: otherKey,
                        regionB: region.key,
                        pixelCount: 1,
                    });
                }

                continue;
            }

            owner[i] = regionIndex;
            regionPixelCounts[region.key] =
                (regionPixelCounts[region.key] ?? 0) + 1;
            const offset = i * 4;
            rgba[offset] = rgb.r;
            rgba[offset + 1] = rgb.g;
            rgba[offset + 2] = rgb.b;
            rgba[offset + 3] = 255;
        }
    });

    return {
        width,
        height,
        rgba,
        overlaps: [...overlapMap.values()],
        regionPixelCounts,
    };
}

export function maskHasExactColor(
    rgba: Uint8ClampedArray,
    color: string,
): boolean {
    const packed = rgbToPacked(hexToRgb(color));

    for (let i = 0; i < rgba.length; i += 4) {
        if ((rgba[i + 3] ?? 0) < 128) {
            continue;
        }

        const pixelPacked = rgbToPacked({
            r: rgba[i] ?? 0,
            g: rgba[i + 1] ?? 0,
            b: rgba[i + 2] ?? 0,
        });

        if (pixelPacked === packed) {
            return true;
        }
    }

    return false;
}

export async function rgbaToPngBlob(
    rgba: Uint8ClampedArray,
    width: number,
    height: number,
): Promise<Blob> {
    if (rgba.length !== width * height * 4) {
        throw new Error(
            'RGBA buffer size does not match the image dimensions.',
        );
    }

    if (typeof OffscreenCanvas !== 'undefined') {
        const canvas = new OffscreenCanvas(width, height);
        const context = canvas.getContext('2d');

        if (!context) {
            throw new Error('Unable to create a mask canvas.');
        }

        context.putImageData(new ImageData(rgba, width, height), 0, 0);

        return canvas.convertToBlob({ type: 'image/png' });
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');

    if (!context) {
        throw new Error('Unable to create a mask canvas.');
    }

    context.putImageData(new ImageData(rgba, width, height), 0, 0);

    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (blob) {
                resolve(blob);
            } else {
                reject(new Error('Unable to encode the region mask.'));
            }
        }, 'image/png');
    });
}

export function inspectExactMask(
    rgba: Uint8ClampedArray,
    width: number,
    height: number,
    regions: Array<{ key: string; maskColor: string }>,
): Record<string, MaskColorBounds> {
    const packedToKey = new Map(
        regions.map((region) => [
            rgbToPacked(hexToRgb(region.maskColor)),
            region.key,
        ]),
    );
    const result: Record<string, MaskColorBounds> = Object.fromEntries(
        regions.map((region) => [
            region.key,
            {
                pixelCount: 0,
                bounds: {
                    minX: width,
                    minY: height,
                    maxX: -1,
                    maxY: -1,
                },
            },
        ]),
    );

    for (let index = 0; index < width * height; index += 1) {
        const offset = index * 4;

        if ((rgba[offset + 3] ?? 0) < 128) {
            continue;
        }

        const key = packedToKey.get(
            rgbToPacked({
                r: rgba[offset] ?? 0,
                g: rgba[offset + 1] ?? 0,
                b: rgba[offset + 2] ?? 0,
            }),
        );

        if (!key) {
            continue;
        }

        const x = index % width;
        const y = Math.floor(index / width);
        const entry = result[key];
        entry.pixelCount += 1;
        entry.bounds.minX = Math.min(entry.bounds.minX, x);
        entry.bounds.minY = Math.min(entry.bounds.minY, y);
        entry.bounds.maxX = Math.max(entry.bounds.maxX, x);
        entry.bounds.maxY = Math.max(entry.bounds.maxY, y);
    }

    for (const entry of Object.values(result)) {
        if (entry.pixelCount === 0) {
            entry.bounds = { minX: 0, minY: 0, maxX: 0, maxY: 0 };
        }
    }

    return result;
}

export function pointInPolygon(point: Point, polygon: Point[]): boolean {
    let inside = false;

    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i].x;
        const yi = polygon[i].y;
        const xj = polygon[j].x;
        const yj = polygon[j].y;
        const intersect =
            yi > point.y !== yj > point.y &&
            point.x <
                ((xj - xi) * (point.y - yi)) / (yj - yi + Number.EPSILON) + xi;

        if (intersect) {
            inside = !inside;
        }
    }

    return inside;
}
