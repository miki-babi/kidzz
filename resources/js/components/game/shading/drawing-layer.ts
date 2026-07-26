import type {
    Point,
    ShadingGameResultSummary,
    ValidationResult,
} from '@/types/shading';

export type ShadingDrawingTool = 'brush' | 'eraser';

export type ShadingStroke = {
    id: string;
    tool: ShadingDrawingTool;
    color: string;
    brushSize: number;
    points: Point[];
};

const MAX_RESULT_REGIONS = 256;

function clamp01(value: number): number {
    if (!Number.isFinite(value)) {
        return 0;
    }

    return Math.min(1, Math.max(0, value));
}

function drawStroke(
    context: CanvasRenderingContext2D,
    stroke: ShadingStroke,
): void {
    if (stroke.points.length === 0) {
        return;
    }

    context.save();
    context.globalCompositeOperation =
        stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
    context.strokeStyle = stroke.color;
    context.fillStyle = stroke.color;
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
        context.restore();

        return;
    }

    context.beginPath();
    context.moveTo(stroke.points[0].x, stroke.points[0].y);

    for (let index = 1; index < stroke.points.length; index += 1) {
        const point = stroke.points[index];
        context.lineTo(point.x, point.y);
    }

    context.stroke();
    context.restore();
}

function createCanvas(width: number, height: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    return canvas;
}

export function rasterizeStrokesToImageData(
    width: number,
    height: number,
    strokes: ShadingStroke[],
): ImageData {
    const canvas = createCanvas(width, height);
    const context = canvas.getContext('2d', {
        willReadFrequently: true,
    });

    if (!context) {
        throw new Error('Unable to create the drawing canvas.');
    }

    for (const stroke of strokes) {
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
