import type { CSSProperties } from 'react';

/**
 * Frame asset is 1190×138 after crop. End caps are sliced at the source
 * cap width so only the middle trough stretches when `width` > natural.
 */
const FRAME_SRC = '/asset/progress-bar.png';
/** Source pixels for each circular end cap (≈ frame height). */
const FRAME_CAP_SRC_PX = 140;
const TROUGH_TOP_PCT = 27;
const TROUGH_BOTTOM_PCT = 27;
const FILL_COLOR = '#6BAA3A';
const FILL_PATTERN = `repeating-linear-gradient(
    90deg,
    rgba(0, 0, 0, 0.12) 0 6px,
    transparent 6px 14px
  ),
  repeating-linear-gradient(
    45deg,
    rgba(255, 255, 255, 0.1) 0 4px,
    transparent 4px 10px
  ),
  ${FILL_COLOR}`;

interface GameProgressBarProps {
    current: number;
    total: number;
    /**
     * Absolute positioning for kid shells.
     * Pass `bottom`, `height`, and `width` (wider than natural stretches the middle only).
     */
    style?: CSSProperties;
    className?: string;
}

export function GameProgressBar({
    current,
    total,
    style,
    className = '',
}: GameProgressBarProps) {
    const progressPct =
        total > 0 ? Math.min(current, total) / total : 0;
    const progressDisplayPct = Math.round(progressPct * 100);

    const { bottom, height = 40, width = 520, ...restStyle } = style ?? {};

    const heightPx = typeof height === 'number' ? height : Number.parseFloat(String(height));
    const widthPx = typeof width === 'number' ? width : Number.parseFloat(String(width));

    // Caps stay circular (width === height); trough is the rest.
    const capPct = widthPx > 0 ? (heightPx / widthPx) * 100 : 12;
    const troughLeftPct = capPct;
    const troughRightPct = capPct;
    const troughWidthPct = 100 - troughLeftPct - troughRightPct;
    const flowerLeftPct = troughLeftPct + troughWidthPct * progressPct;

    return (
        <div
            className={`absolute left-1/2 z-20 -translate-x-1/2 overflow-visible ${className}`}
            style={{
                bottom,
                height,
                width,
                ...restStyle,
            }}
            role="progressbar"
            aria-valuenow={progressDisplayPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progress: ${current} of ${total}`}
        >
            <div className="relative size-full">
                {/* 3-slice frame: caps stay round, middle stretches. */}
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0"
                    style={{
                        borderStyle: 'solid',
                        borderWidth: `0 ${heightPx}px`,
                        borderImageSource: `url(${FRAME_SRC})`,
                        borderImageSlice: `0 ${FRAME_CAP_SRC_PX} 0 ${FRAME_CAP_SRC_PX} fill`,
                        borderImageWidth: `0 ${heightPx}px`,
                        borderImageRepeat: 'stretch',
                    }}
                />

                {/* Green fill sits above the frame track, clipped to the trough. */}
                <div
                    className="pointer-events-none absolute overflow-hidden rounded-full"
                    style={{
                        left: `${troughLeftPct}%`,
                        right: `${troughRightPct}%`,
                        top: `${TROUGH_TOP_PCT}%`,
                        bottom: `${TROUGH_BOTTOM_PCT}%`,
                    }}
                >
                    <div
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{
                            width: `${progressDisplayPct}%`,
                            background: FILL_PATTERN,
                        }}
                    />
                </div>

                <img
                    src="/asset/flower.png"
                    alt=""
                    className="pointer-events-none absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 object-contain transition-all duration-500 ease-out"
                    style={{
                        left: `${flowerLeftPct}%`,
                        height: '118%',
                        width: 'auto',
                    }}
                    draggable={false}
                />
            </div>
        </div>
    );
}
