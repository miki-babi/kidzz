import { describe, expect, it } from 'vitest';
import {
    isShadingPreviewDataMessage,
    isShadingPreviewReadyMessage,
    SHADING_PREVIEW_DATA,
    SHADING_PREVIEW_READY,
} from '@/lib/shading/preview-channel';

describe('shading preview channel', () => {
    it('accepts ready messages only for the expected channel', () => {
        const message = {
            type: SHADING_PREVIEW_READY,
            channel: 'expected',
        };

        expect(isShadingPreviewReadyMessage(message, 'expected')).toBe(true);
        expect(isShadingPreviewReadyMessage(message, 'other')).toBe(false);
    });

    it('accepts complete preview data messages', () => {
        const message = {
            type: SHADING_PREVIEW_DATA,
            channel: 'expected',
            definition: {},
            mask: new Blob(['mask'], { type: 'image/png' }),
        };

        expect(isShadingPreviewDataMessage(message, 'expected')).toBe(true);
        expect(
            isShadingPreviewDataMessage(
                { ...message, mask: 'not-a-blob' },
                'expected',
            ),
        ).toBe(false);
    });
});
