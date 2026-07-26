/// <reference lib="webworker" />

import { generateExactMask } from '@/lib/shading/mask';
import type { MaskWorkerRequest, MaskWorkerResponse } from '@/types/shading';

declare const self: DedicatedWorkerGlobalScope;

self.onmessage = (event: MessageEvent<MaskWorkerRequest>): void => {
    const message = event.data;

    if (message.type === 'cancel') {
        return;
    }

    try {
        const progress: MaskWorkerResponse = {
            type: 'progress',
            requestId: message.requestId,
            progress: 0.1,
        };
        self.postMessage(progress);

        const generated = generateExactMask(
            message.width,
            message.height,
            message.regions,
        );
        const rgbaBuffer = generated.rgba.buffer as ArrayBuffer;

        const response: MaskWorkerResponse = {
            type: 'mask',
            requestId: message.requestId,
            width: generated.width,
            height: generated.height,
            rgba: rgbaBuffer,
            overlaps: generated.overlaps,
            regionPixelCounts: generated.regionPixelCounts,
        };

        self.postMessage(response, [rgbaBuffer]);
    } catch (error) {
        const response: MaskWorkerResponse = {
            type: 'error',
            requestId: message.requestId,
            message:
                error instanceof Error
                    ? error.message
                    : 'Mask generation failed.',
        };
        self.postMessage(response);
    }
};
