import { hexToRgb, rgbToPacked } from '@/lib/shading/colors';
import type {
    Point,
    ShadingDefinitionRegion,
    ShadingGameResultSummary,
    ValidationResult,
} from '@/types/shading';

export type ShadingDrawingTool = 'brush' | 'eraser' | 'none';

export type ShadingStroke = {
    id: string;
    tool: Exclude<ShadingDrawingTool, 'none'>;
    color: string;
    brushSize: number;
    points: Point[];
    regionKey: string;
};

const MAX_RESULT_REGIONS = 256;

function clamp01(value: number): number {
    if (!Number.isFinite(value)) {
        return 0;
    }

    return Math.min(1, Math.max(0, value));
}

function stampStroke(
    context: CanvasRenderingContext2D,
    stroke: ShadingStroke,
    options?: { opaque?: boolean },
): void {
    if (stroke.points.length === 0) {
        return;
    }

    const color = options?.opaque ? '#000000' : stroke.color;

    context.strokeStyle = color;
    context.fillStyle = color;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.lineWidth = Math.max(1, stroke.brushSize);

    if (stroke.points.length === 1) {
        const point = stroke.points[0];
        context.beginPath();
        context.arc(
            point.x,
            point.y,
            Math.max(0.5, stroke.brushSize / 2),
            0,
            Math.PI * 2,
        );
        context.fill();

        return;
    }

    context.beginPath();
    context.moveTo(stroke.points[0].x, stroke.points[0].y);

    for (let index = 1; index < stroke.points.length; index += 1) {
        const point = stroke.points[index];
        context.lineTo(point.x, point.y);
    }

    context.stroke();
}

function drawStroke(
    context: CanvasRenderingContext2D,
    stroke: ShadingStroke,
): void {
    context.save();
    context.globalCompositeOperation =
        stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
    stampStroke(context, stroke, { opaque: stroke.tool === 'eraser' });
    context.restore();
}

function createCanvas(width: number, height: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    return canvas;
}

function packedColorAt(mask: ImageData, x: number, y: number): number | null {
    if (x < 0 || y < 0 || x >= mask.width || y >= mask.height) {
        return null;
    }

    const offset = (Math.floor(y) * mask.width + Math.floor(x)) * 4;
    const alpha = mask.data[offset + 3] ?? 0;

    if (alpha < 128) {
        return null;
    }

    return rgbToPacked({
        r: mask.data[offset] ?? 0,
        g: mask.data[offset + 1] ?? 0,
        b: mask.data[offset + 2] ?? 0,
    });
}

export function regionKeyAtPoint(
    mask: ImageData,
    regions: readonly ShadingDefinitionRegion[],
    point: Point,
): string | null {
    const packed = packedColorAt(mask, point.x, point.y);

    if (packed === null) {
        return null;
    }

    const region = regions.find(
        (entry) => rgbToPacked(hexToRgb(entry.maskColor)) === packed,
    );

    return region?.key ?? null;
}

export function pointInRegion(
    mask: ImageData,
    regions: readonly ShadingDefinitionRegion[],
    regionKey: string,
    point: Point,
): boolean {
    return regionKeyAtPoint(mask, regions, point) === regionKey;
}

/** Pick the region a hint demo should target (failed → required → first). */
export function resolveHintRegionKey(
    regions: readonly ShadingDefinitionRegion[],
    validationRegions?: ReadonlyArray<{ regionKey: string; passed: boolean }> | null,
): string | null {
    const failedKey = validationRegions?.find((region) => !region.passed)
        ?.regionKey;

    return (
        failedKey ??
        regions.find((region) => region.required)?.key ??
        regions[0]?.key ??
        null
    );
}

/**
 * Sample a short brush path inside a region for the live hint demo.
 * Prefers a horizontal scan through the vertical midpoint of the bounds.
 */
export function sampleRegionDemoPoints(
    mask: ImageData,
    regions: readonly ShadingDefinitionRegion[],
    region: ShadingDefinitionRegion,
    step = 4,
): Point[] {
    const { minX, minY, maxX, maxY } = region.bounds;
    const midY = Math.round((minY + maxY) / 2);
    const alongMid: Point[] = [];

    for (let x = Math.ceil(minX); x <= Math.floor(maxX); x += step) {
        const point = { x, y: midY };

        if (pointInRegion(mask, regions, region.key, point)) {
            alongMid.push(point);
        }
    }

    if (alongMid.length >= 2) {
        return alongMid;
    }

    const scanned: Point[] = [];

    for (let y = Math.ceil(minY); y <= Math.floor(maxY); y += step) {
        for (let x = Math.ceil(minX); x <= Math.floor(maxX); x += step) {
            const point = { x, y };

            if (pointInRegion(mask, regions, region.key, point)) {
                scanned.push(point);
            }
        }

        if (scanned.length >= 8) {
            break;
        }
    }

    return scanned;
}

export type RegionOverlayBuffers = {
    width: number;
    height: number;
    fill: Uint8ClampedArray;
    border: Uint8ClampedArray;
};

export type RegionOverlayCanvases = {
    fill: HTMLCanvasElement;
    border: HTMLCanvasElement;
};

function regionMembership(mask: ImageData, targetPacked: number): Uint8Array {
    const membership = new Uint8Array(mask.width * mask.height);

    for (let index = 0; index < membership.length; index += 1) {
        const offset = index * 4;
        const alpha = mask.data[offset + 3] ?? 0;

        if (alpha < 128) {
            continue;
        }

        const packed = rgbToPacked({
            r: mask.data[offset] ?? 0,
            g: mask.data[offset + 1] ?? 0,
            b: mask.data[offset + 2] ?? 0,
        });

        if (packed === targetPacked) {
            membership[index] = 1;
        }
    }

    return membership;
}

function isOutsideRegion(
    membership: Uint8Array,
    width: number,
    height: number,
    x: number,
    y: number,
): boolean {
    if (x < 0 || y < 0 || x >= width || y >= height) {
        return true;
    }

    return membership[y * width + x] === 0;
}

export const DEFAULT_REGION_BORDER_THICKNESS = 4;

type RgbLike = {
    r: number;
    g: number;
    b: number;
};

export type RegionOverlayOptions = {
    borderColor?: RgbLike;
    borderThickness?: number;
};

function resolveOverlayOptions(
    options: RegionOverlayOptions | RgbLike = {},
): Required<RegionOverlayOptions> {
    if ('r' in options && 'g' in options && 'b' in options) {
        return {
            borderColor: options,
            borderThickness: DEFAULT_REGION_BORDER_THICKNESS,
        };
    }

    return {
        borderColor: options.borderColor ?? { r: 37, g: 99, b: 235 },
        borderThickness: Math.max(
            1,
            options.borderThickness ?? DEFAULT_REGION_BORDER_THICKNESS,
        ),
    };
}

/**
 * Builds a white fill of the exact region shape plus a traced border
 * along the region's mask edge, thickened inward by borderThickness pixels.
 */
export function buildRegionOverlayBuffers(
    mask: ImageData,
    region: ShadingDefinitionRegion,
    options: RegionOverlayOptions | RgbLike = {},
): RegionOverlayBuffers {
    const { borderColor, borderThickness } = resolveOverlayOptions(options);
    const width = mask.width;
    const height = mask.height;
    const targetPacked = rgbToPacked(hexToRgb(region.maskColor));
    const membership = regionMembership(mask, targetPacked);
    const fill = new Uint8ClampedArray(width * height * 4);
    let border = new Uint8ClampedArray(width * height * 4);
    const neighbors = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
    ] as const;

    for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
            const index = y * width + x;

            if (membership[index] !== 1) {
                continue;
            }

            const offset = index * 4;
            fill[offset] = 255;
            fill[offset + 1] = 255;
            fill[offset + 2] = 255;
            fill[offset + 3] = 255;

            const isEdge = neighbors.some(([dx, dy]) =>
                isOutsideRegion(membership, width, height, x + dx, y + dy),
            );

            if (!isEdge) {
                continue;
            }

            border[offset] = borderColor.r;
            border[offset + 1] = borderColor.g;
            border[offset + 2] = borderColor.b;
            border[offset + 3] = 255;
        }
    }

    // Thicken the traced border inward to the requested width.
    for (let pass = 1; pass < borderThickness; pass += 1) {
        const thickened = new Uint8ClampedArray(border);

        for (let y = 0; y < height; y += 1) {
            for (let x = 0; x < width; x += 1) {
                const index = y * width + x;
                const offset = index * 4;

                if ((border[offset + 3] ?? 0) < 128) {
                    continue;
                }

                for (const [dx, dy] of neighbors) {
                    const nx = x + dx;
                    const ny = y + dy;

                    if (isOutsideRegion(membership, width, height, nx, ny)) {
                        continue;
                    }

                    const neighborOffset = (ny * width + nx) * 4;
                    thickened[neighborOffset] = borderColor.r;
                    thickened[neighborOffset + 1] = borderColor.g;
                    thickened[neighborOffset + 2] = borderColor.b;
                    thickened[neighborOffset + 3] = 255;
                }
            }
        }

        border = thickened;
    }

    return { width, height, fill, border };
}

function buffersToCanvas(
    width: number,
    height: number,
    rgba: Uint8ClampedArray,
): HTMLCanvasElement {
    const canvas = createCanvas(width, height);
    const context = canvas.getContext('2d');

    if (!context) {
        throw new Error('Unable to create a region overlay canvas.');
    }

    context.putImageData(
        new ImageData(new Uint8ClampedArray(rgba), width, height),
        0,
        0,
    );

    return canvas;
}

export function createRegionOverlayCanvases(
    mask: ImageData,
    region: ShadingDefinitionRegion,
    options: RegionOverlayOptions | RgbLike = {},
): RegionOverlayCanvases {
    const buffers = buildRegionOverlayBuffers(mask, region, options);

    return {
        fill: buffersToCanvas(buffers.width, buffers.height, buffers.fill),
        border: buffersToCanvas(buffers.width, buffers.height, buffers.border),
    };
}

function clipCanvasToRegion(
    context: CanvasRenderingContext2D,
    mask: ImageData,
    region: ShadingDefinitionRegion,
): void {
    const regionMask = createCanvas(mask.width, mask.height);
    const regionContext = regionMask.getContext('2d', {
        willReadFrequently: true,
    });

    if (!regionContext) {
        return;
    }

    const image = regionContext.createImageData(mask.width, mask.height);
    const targetPacked = rgbToPacked(hexToRgb(region.maskColor));

    for (let index = 0; index < mask.width * mask.height; index += 1) {
        const offset = index * 4;
        const alpha = mask.data[offset + 3] ?? 0;
        const packed = rgbToPacked({
            r: mask.data[offset] ?? 0,
            g: mask.data[offset + 1] ?? 0,
            b: mask.data[offset + 2] ?? 0,
        });

        if (alpha >= 128 && packed === targetPacked) {
            image.data[offset + 3] = 255;
        }
    }

    regionContext.putImageData(image, 0, 0);
    context.globalCompositeOperation = 'destination-in';
    context.drawImage(regionMask, 0, 0);
    context.globalCompositeOperation = 'source-over';
}

/**
 * Stamp a single stroke and clip it to the region mask. Used for live
 * brush/eraser preview so thick brushes cannot spill outside the shape.
 */
export function rasterizeClippedStrokeToImageData(
    width: number,
    height: number,
    stroke: ShadingStroke,
    mask: ImageData,
    region: ShadingDefinitionRegion,
): ImageData {
    const canvas = createCanvas(width, height);
    const context = canvas.getContext('2d', {
        willReadFrequently: true,
    });

    if (!context) {
        throw new Error('Unable to create the stroke preview canvas.');
    }

    stampStroke(context, stroke, {
        opaque: stroke.tool === 'eraser',
    });
    clipCanvasToRegion(context, mask, region);

    return context.getImageData(0, 0, width, height);
}

export function rasterizeStrokesToImageData(
    width: number,
    height: number,
    strokes: ShadingStroke[],
    options?: {
        mask?: ImageData;
        regions?: readonly ShadingDefinitionRegion[];
    },
): ImageData {
    const canvas = createCanvas(width, height);
    const context = canvas.getContext('2d', {
        willReadFrequently: true,
    });

    if (!context) {
        throw new Error('Unable to create the drawing canvas.');
    }

    const regionsByKey = new Map(
        (options?.regions ?? []).map((region) => [region.key, region]),
    );

    for (const stroke of strokes) {
        const region = regionsByKey.get(stroke.regionKey);

        if (options?.mask && region) {
            const strokeCanvas = createCanvas(width, height);
            const strokeContext = strokeCanvas.getContext('2d', {
                willReadFrequently: true,
            });

            if (!strokeContext) {
                throw new Error('Unable to create the stroke canvas.');
            }

            stampStroke(strokeContext, stroke, {
                opaque: stroke.tool === 'eraser',
            });
            clipCanvasToRegion(strokeContext, options.mask, region);

            if (stroke.tool === 'eraser') {
                context.save();
                context.globalCompositeOperation = 'destination-out';
                context.drawImage(strokeCanvas, 0, 0);
                context.restore();
            } else {
                context.drawImage(strokeCanvas, 0, 0);
            }

            continue;
        }

        drawStroke(context, stroke);
    }

    return context.getImageData(0, 0, width, height);
}

export async function loadImageData(
    url: string,
    width: number,
    height: number,
): Promise<ImageData> {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const nextImage = new Image();

        if (!url.startsWith('data:') && !url.startsWith('blob:')) {
            nextImage.crossOrigin = 'anonymous';
        }

        nextImage.decoding = 'async';
        nextImage.onload = () => resolve(nextImage);
        nextImage.onerror = () =>
            reject(new Error('Unable to load the shading mask.'));
        nextImage.src = url;
    });
    const canvas = createCanvas(width, height);
    const context = canvas.getContext('2d', {
        willReadFrequently: true,
    });

    if (!context) {
        throw new Error('Unable to read the shading mask.');
    }

    context.imageSmoothingEnabled = false;
    context.clearRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);

    try {
        return context.getImageData(0, 0, width, height);
    } catch {
        throw new Error(
            'The shading mask must allow same-origin canvas access.',
        );
    }
}

export function toBoundedShadingSummary(
    result: ValidationResult,
    allowedRegionKeys: readonly string[],
): ShadingGameResultSummary {
    const allowedKeys = new Set(allowedRegionKeys);
    const stars = Math.min(3, Math.max(0, Math.trunc(result.stars))) as
        | 0
        | 1
        | 2
        | 3;

    return {
        passed: result.completed,
        stars,
        overallCoverage: clamp01(result.overallCoverage),
        overallColorAccuracy: clamp01(result.overallColorAccuracy),
        outOfBoundsPercentage: clamp01(result.outOfBoundsPercentage),
        regions: result.regions
            .filter((region) => allowedKeys.has(region.regionKey))
            .slice(0, MAX_RESULT_REGIONS)
            .map((region) => ({
                regionKey: region.regionKey,
                coverage: clamp01(region.coverage),
                colorAccuracy: clamp01(region.colorAccuracy),
                passed: region.passed,
            })),
    };
}
