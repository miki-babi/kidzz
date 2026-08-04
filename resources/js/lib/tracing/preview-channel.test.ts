import { describe, expect, it } from 'vitest';
import {
    isTracingPreviewDataMessage,
    isTracingPreviewReadyMessage,
    TRACING_PREVIEW_DATA,
    TRACING_PREVIEW_READY,
} from '@/lib/tracing/preview-channel';

describe('tracing preview channel', () => {
    it('accepts ready messages only for the expected channel', () => {
        const message = {
            type: TRACING_PREVIEW_READY,
            channel: 'expected',
        };

        expect(isTracingPreviewReadyMessage(message, 'expected')).toBe(true);
        expect(isTracingPreviewReadyMessage(message, 'other')).toBe(false);
    });

    it('accepts complete preview data messages', () => {
        const message = {
            type: TRACING_PREVIEW_DATA,
            channel: 'expected',
            play: {
                gameVersionId: 1,
                version: 1,
                settings: { hitRadius: 12 },
                rounds: [
                    {
                        id: 'A',
                        label: 'A',
                        artworkUrl: 'https://example.test/a.webp',
                        width: 512,
                        height: 512,
                        viewBox: [0, 0, 100, 100] as [
                            number,
                            number,
                            number,
                            number,
                        ],
                        strokes: [
                            {
                                id: 's1',
                                width: 14,
                                waypoints: [
                                    { x: 10, y: 10 },
                                    { x: 20, y: 20 },
                                ],
                            },
                        ],
                    },
                ],
            },
        };

        expect(isTracingPreviewDataMessage(message, 'expected')).toBe(true);
        expect(
            isTracingPreviewDataMessage(
                { ...message, play: { ...message.play, rounds: 'nope' } },
                'expected',
            ),
        ).toBe(false);
        expect(isTracingPreviewDataMessage(message, 'other')).toBe(false);
    });
});
