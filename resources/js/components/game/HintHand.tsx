import type { CSSProperties } from 'react';
import { useHintHandImage } from '@/hooks/use-hint-hand-image';
import {
    HINT_HAND,
    handAnchorTransform,
    markHintHandImageFailed,
    markHintHandImageLoaded,
} from '@/lib/hint-hand';

type HintHandProps = {
    x: number;
    y: number;
    /** Extra CSS animation class, e.g. hint-hand-tap */
    motionClassName?: string;
    style?: CSSProperties;
};

/**
 * Floating hand overlay for live hint demos. Uses fixed viewport coords.
 * Prefers `/asset/hint-hand.png` with a fingertip hotspot; falls back to emoji.
 */
export function HintHand({
    x,
    y,
    motionClassName = 'hint-hand-tap',
    style,
}: HintHandProps) {
    const useImage = useHintHandImage();

    return (
        <span
            className={`hint-hand-demo ${motionClassName}`}
            style={{
                position: 'fixed',
                left: x,
                top: y,
                transform: handAnchorTransform(useImage),
                zIndex: 60,
                ...style,
            }}
            aria-hidden="true"
        >
            {useImage ? (
                <img
                    src={HINT_HAND.src}
                    alt=""
                    width={HINT_HAND.widthPx}
                    height={HINT_HAND.widthPx}
                    className="hint-hand-demo__img"
                    draggable={false}
                    onLoad={() => {
                        markHintHandImageLoaded();
                    }}
                    onError={() => {
                        markHintHandImageFailed();
                    }}
                />
            ) : (
                HINT_HAND.emoji
            )}
        </span>
    );
}
