import { generateExactMask } from '@/lib/shading/mask';
import { indexMask, validateDrawing } from '@/lib/shading/validation';
import type {
    MaskWorkerRequest,
    MaskWorkerResponse,
    RegionCommand,
    ShadingDefinitionRegion,
    ShadingRewards,
    ValidationResult,
    ValidationWorkerRequest,
    ValidationWorkerResponse,
} from '@/types/shading';

function createId(): string {
    return crypto.randomUUID();
}

export async function generateMaskWithFallback(
    width: number,
    height: number,
    regions: Array<{
        key: string;
        maskColor: string;
        commands: RegionCommand[];
    }>,
): Promise<ReturnType<typeof generateExactMask>> {
    if (typeof Worker === 'undefined') {
        return generateExactMask(width, height, regions);
    }

    try {
        const worker = new Worker(
            new URL('./mask.worker.ts', import.meta.url),
            { type: 'module' },
        );

        return await new Promise((resolve, reject) => {
            const requestId = createId();

            worker.onmessage = (event: MessageEvent<MaskWorkerResponse>) => {
                const message = event.data;

                if (message.requestId !== requestId) {
                    return;
                }

                if (message.type === 'mask') {
                    worker.terminate();
                    resolve({
                        width: message.width,
                        height: message.height,
                        rgba: new Uint8ClampedArray(message.rgba),
                        overlaps: message.overlaps,
                        regionPixelCounts: message.regionPixelCounts,
                    });
                }

                if (message.type === 'error') {
                    worker.terminate();
                    reject(new Error(message.message));
                }
            };

            worker.onerror = () => {
                worker.terminate();
                reject(new Error('Mask worker failed.'));
            };

            const request: MaskWorkerRequest = {
                type: 'generate-mask',
                requestId,
                width,
                height,
                regions,
            };
            worker.postMessage(request);
        });
    } catch {
        return generateExactMask(width, height, regions);
    }
}

export async function validateDrawingWithFallback(input: {
    width: number;
    height: number;
    maskRgba: Uint8ClampedArray;
    drawingRgba: Uint8ClampedArray;
    regions: ShadingDefinitionRegion[];
    rewards: ShadingRewards;
}): Promise<ValidationResult> {
    const runOnMain = (): ValidationResult => {
        const indexed = indexMask(
            input.maskRgba,
            input.width,
            input.height,
            input.regions,
        );

        return validateDrawing(
            indexed,
            input.drawingRgba,
            input.regions,
            input.rewards,
        );
    };

    if (typeof Worker === 'undefined') {
        return runOnMain();
    }

    try {
        const worker = new Worker(
            new URL('./validation.worker.ts', import.meta.url),
            { type: 'module' },
        );

        return await new Promise((resolve, reject) => {
            const requestId = createId();
            const maskBuffer = input.maskRgba.slice().buffer;
            const drawingBuffer = input.drawingRgba.slice().buffer;

            worker.onmessage = (
                event: MessageEvent<ValidationWorkerResponse>,
            ) => {
                const message = event.data;

                if (message.requestId !== requestId) {
                    return;
                }

                if (message.type === 'result') {
                    worker.terminate();
                    resolve(message.result);
                }

                if (message.type === 'error') {
                    worker.terminate();
                    reject(new Error(message.message));
                }
            };

            worker.onerror = () => {
                worker.terminate();
                reject(new Error('Validation worker failed.'));
            };

            const request: ValidationWorkerRequest = {
                type: 'validate',
                requestId,
                width: input.width,
                height: input.height,
                maskRgba: maskBuffer,
                drawingRgba: drawingBuffer,
                regions: input.regions,
                rewards: input.rewards,
            };
            worker.postMessage(request, [maskBuffer, drawingBuffer]);
        });
    } catch {
        return runOnMain();
    }
}
