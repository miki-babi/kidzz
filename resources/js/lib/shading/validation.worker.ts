/// <reference lib="webworker" />

import { indexMask, validateDrawing } from '@/lib/shading/validation';
import type {
    ValidationWorkerRequest,
    ValidationWorkerResponse,
} from '@/types/shading';

declare const self: DedicatedWorkerGlobalScope;

self.onmessage = (event: MessageEvent<ValidationWorkerRequest>): void => {
    const message = event.data;

    try {
        self.postMessage({
            type: 'progress',
            requestId: message.requestId,
            progress: 0.2,
        } satisfies ValidationWorkerResponse);

        const mask = new Uint8ClampedArray(message.maskRgba);
        const drawing = new Uint8ClampedArray(message.drawingRgba);
        const indexed = indexMask(
            mask,
            message.width,
            message.height,
            message.regions,
        );
        const result = validateDrawing(
            indexed,
            drawing,
            message.regions,
            message.rewards,
        );

        self.postMessage({
            type: 'result',
            requestId: message.requestId,
            result,
        } satisfies ValidationWorkerResponse);
    } catch (error) {
        self.postMessage({
            type: 'error',
            requestId: message.requestId,
            message:
                error instanceof Error ? error.message : 'Validation failed.',
        } satisfies ValidationWorkerResponse);
    }
};
