import type { TracingPlayConfig } from '@/types/tracing';

export const TRACING_PREVIEW_READY = 'tracing-preview:ready';
export const TRACING_PREVIEW_DATA = 'tracing-preview:data';

export type TracingPreviewReadyMessage = {
    type: typeof TRACING_PREVIEW_READY;
    channel: string;
};

export type TracingPreviewDataMessage = {
    type: typeof TRACING_PREVIEW_DATA;
    channel: string;
    play: TracingPlayConfig;
};

export function isTracingPreviewReadyMessage(
    value: unknown,
    channel: string,
): value is TracingPreviewReadyMessage {
    if (!value || typeof value !== 'object') {
        return false;
    }

    const message = value as Partial<TracingPreviewReadyMessage>;

    return (
        message.type === TRACING_PREVIEW_READY && message.channel === channel
    );
}

export function isTracingPreviewDataMessage(
    value: unknown,
    channel: string,
): value is TracingPreviewDataMessage {
    if (!value || typeof value !== 'object') {
        return false;
    }

    const message = value as Partial<TracingPreviewDataMessage>;

    return (
        message.type === TRACING_PREVIEW_DATA &&
        message.channel === channel &&
        message.play !== null &&
        typeof message.play === 'object' &&
        Array.isArray(message.play.rounds)
    );
}
