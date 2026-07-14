import type { CSSProperties } from 'react';

interface GameProgressBarProps {
    current: number;
    total: number;
    trackColor: string;
    fillColor: string;
    height: number;
    /** Absolute positioning for kid shells (Matching / Emotions). */
    style?: CSSProperties;
    className?: string;
}

export function GameProgressBar({
    current,
    total,
    trackColor,
    fillColor,
    height,
    style,
    className = '',
}: GameProgressBarProps) {
    const progressPct =
        total > 0 ? Math.round((Math.min(current, total) / total) * 100) : 0;

    return (
        <div
            className={`absolute z-20 overflow-hidden rounded-full ${className}`}
            style={{
                height,
                backgroundColor: trackColor,
                ...style,
            }}
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progress: ${current} of ${total}`}
        >
            <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                    width: `${progressPct}%`,
                    backgroundColor: fillColor,
                }}
            />
        </div>
    );
}
