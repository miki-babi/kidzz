import { afterEach, describe, expect, it } from 'vitest';
import {
    HINT_HAND,
    getHintHandImageAvailable,
    handAnchorTransform,
    markHintHandImageFailed,
    markHintHandImageLoaded,
    resetHintHandImageProbeForTests,
    svgHandTopLeft,
    tipAlignedOffset,
} from '@/lib/hint-hand';

afterEach(() => {
    resetHintHandImageProbeForTests();
});

describe('tipAlignedOffset', () => {
    it('places the tip at width*tipX and height*tipY', () => {
        expect(tipAlignedOffset(100, 80, 0.5, 0.1)).toEqual({
            x: 50,
            y: 8,
        });
    });

    it('defaults to HINT_HAND tip fractions', () => {
        const tip = tipAlignedOffset(HINT_HAND.widthPx, HINT_HAND.widthPx);

        expect(tip.x).toBe(HINT_HAND.widthPx * HINT_HAND.tipX);
        expect(tip.y).toBe(HINT_HAND.widthPx * HINT_HAND.tipY);
    });
});

describe('handAnchorTransform', () => {
    it('anchors the image fingertip', () => {
        expect(handAnchorTransform(true)).toBe(
            `translate(-${HINT_HAND.tipX * 100}%, -${HINT_HAND.tipY * 100}%)`,
        );
    });

    it('anchors the emoji hotspot', () => {
        expect(handAnchorTransform(false)).toBe(
            `translate(-${HINT_HAND.emojiTipX * 100}%, -${HINT_HAND.emojiTipY * 100}%)`,
        );
    });
});

describe('svgHandTopLeft', () => {
    it('offsets so the image tip sits on the point', () => {
        const point = { x: 40, y: 60 };
        const topLeft = svgHandTopLeft(point, true, 20);

        expect(topLeft).toEqual({
            x: 40 - 20 * HINT_HAND.tipX,
            y: 60 - 20 * HINT_HAND.tipY,
        });
    });

    it('uses emoji svg fudge offsets when falling back', () => {
        const point = { x: 40, y: 60 };

        expect(svgHandTopLeft(point, false)).toEqual({
            x: 40 - HINT_HAND.emojiSvgOffsetX,
            y: 60 - HINT_HAND.emojiSvgOffsetY,
        });
    });
});

describe('hint hand image probe cache', () => {
    it('starts unknown and records load / failure', () => {
        expect(getHintHandImageAvailable()).toBeNull();

        markHintHandImageLoaded();
        expect(getHintHandImageAvailable()).toBe(true);

        resetHintHandImageProbeForTests();
        markHintHandImageFailed();
        expect(getHintHandImageAvailable()).toBe(false);
    });
});
