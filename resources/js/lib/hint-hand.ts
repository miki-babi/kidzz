/**
 * Shared hint-hand asset + fingertip hotspot.
 * Tip fractions are relative to the image top-left (0–1).
 * Place the hand so the tip sits on the target point.
 */

export const HINT_HAND_SRC = '/asset/hint-hand.png';

export const HINT_HAND = {
    src: HINT_HAND_SRC,
    /** HTML overlay display width in CSS pixels. */
    widthPx: 48,
    /** Fingertip X as a fraction of image width (pointing-up hand). */
    tipX: 0.5,
    /** Fingertip Y as a fraction of image height (near the top tip). */
    tipY: 0.1,
    emoji: '👆',
    /** Emoji translate fractions (legacy look). */
    emojiTipX: 0.4,
    emojiTipY: 0.1,
    /** SVG ghost-cursor size in viewBox units. */
    svgSize: 20,
    /** Emoji fudge offsets in SVG user units (pre-image behavior). */
    emojiSvgOffsetX: 4,
    emojiSvgOffsetY: 14,
} as const;

/** Pixel/svg offset from top-left to the tip for a given box size. */
export function tipAlignedOffset(
    width: number,
    height: number,
    tipX: number = HINT_HAND.tipX,
    tipY: number = HINT_HAND.tipY,
): { x: number; y: number } {
    return {
        x: width * tipX,
        y: height * tipY,
    };
}

/** CSS transform that anchors the tip (or emoji hotspot) on (left, top). */
export function handAnchorTransform(useImage: boolean): string {
    if (useImage) {
        return `translate(-${HINT_HAND.tipX * 100}%, -${HINT_HAND.tipY * 100}%)`;
    }

    return `translate(-${HINT_HAND.emojiTipX * 100}%, -${HINT_HAND.emojiTipY * 100}%)`;
}

/**
 * Top-left for an SVG hand/emoji so the tip sits on `point`.
 */
export function svgHandTopLeft(
    point: { x: number; y: number },
    useImage: boolean,
    size: number = HINT_HAND.svgSize,
): { x: number; y: number } {
    if (useImage) {
        const tip = tipAlignedOffset(size, size);

        return {
            x: point.x - tip.x,
            y: point.y - tip.y,
        };
    }

    return {
        x: point.x - HINT_HAND.emojiSvgOffsetX,
        y: point.y - HINT_HAND.emojiSvgOffsetY,
    };
}

/** Shared session cache: null = unknown, true/false = probe result. */
let handImageAvailable: boolean | null = null;
const handImageListeners = new Set<(available: boolean) => void>();

export function getHintHandImageAvailable(): boolean | null {
    return handImageAvailable;
}

export function subscribeHintHandImageAvailable(
    listener: (available: boolean) => void,
): () => void {
    handImageListeners.add(listener);

    if (handImageAvailable !== null) {
        listener(handImageAvailable);
    }

    return () => {
        handImageListeners.delete(listener);
    };
}

function setHandImageAvailable(available: boolean): void {
    if (handImageAvailable === available) {
        return;
    }

    handImageAvailable = available;

    for (const listener of handImageListeners) {
        listener(available);
    }
}

export function markHintHandImageLoaded(): void {
    setHandImageAvailable(true);
}

export function markHintHandImageFailed(): void {
    setHandImageAvailable(false);
}

/** Probe once per session whether `/asset/hint-hand.png` loads. */
export function probeHintHandImage(): void {
    if (handImageAvailable !== null || typeof Image === 'undefined') {
        return;
    }

    const image = new Image();
    image.onload = () => {
        markHintHandImageLoaded();
    };
    image.onerror = () => {
        markHintHandImageFailed();
    };
    image.src = HINT_HAND_SRC;
}

/** Reset cache — for unit tests only. */
export function resetHintHandImageProbeForTests(): void {
    handImageAvailable = null;
}
