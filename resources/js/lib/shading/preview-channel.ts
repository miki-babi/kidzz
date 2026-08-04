import type { ShadingDefinition } from '@/types/shading';

export const SHADING_PREVIEW_READY = 'shading-preview:ready';
export const SHADING_PREVIEW_DATA = 'shading-preview:data';

export type ShadingPreviewReadyMessage = {
    type: typeof SHADING_PREVIEW_READY;
    channel: string;
};

export type ShadingPreviewDataMessage = {
    type: typeof SHADING_PREVIEW_DATA;
    channel: string;
    definition: Omit<ShadingDefinition, 'maskUrl'>;
    mask: Blob;
};

export function isShadingPreviewReadyMessage(
    value: unknown,
    channel: string,
): value is ShadingPreviewReadyMessage {
    if (!value || typeof value !== 'object') {
        return false;
    }

    const message = value as Partial<ShadingPreviewReadyMessage>;

    return (
        message.type === SHADING_PREVIEW_READY && message.channel === channel
    );
}

export function isShadingPreviewDataMessage(
    value: unknown,
    channel: string,
): value is ShadingPreviewDataMessage {
    if (!value || typeof value !== 'object') {
        return false;
    }

    const message = value as Partial<ShadingPreviewDataMessage>;

    return (
        message.type === SHADING_PREVIEW_DATA &&
        message.channel === channel &&
        message.definition !== null &&
        typeof message.definition === 'object' &&
        message.mask instanceof Blob
    );
}
