import { Pause } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { matchingShellLayout as layout } from '@/components/game/matching/matching-shell-layout';
import { RotateLandscapeOverlay } from '@/components/kid/rotate-landscape-overlay';
import { useKidOrientation } from '@/hooks/use-kid-orientation';

interface MatchingGameShellProps {
    totalRounds: number;
    /** Number of rounds already completed (filled stars). */
    currentRound: number;
    paused: boolean;
    onPause: () => void;
    onResume: () => void;
    onExit: () => void;
    children: ReactNode;
    /** Optional hint panel content shown above the playfield. */
    hint?: ReactNode;
}

export function MatchingGameShell({
    totalRounds,
    currentRound,
    paused,
    onPause,
    onResume,
    onExit,
    children,
    hint,
}: MatchingGameShellProps) {
    const { isPortrait } = useKidOrientation('landscape');

    const rootStyle: CSSProperties = {
        backgroundColor: layout.background,
    };

    const pauseStyle: CSSProperties = {
        top: layout.pause.top,
        left: layout.pause.left,
        width: layout.pause.size,
        height: layout.pause.size,
        backgroundColor: layout.pause.background,
    };

    const stageStyle: CSSProperties = {
        paddingTop: layout.stage.paddingTop,
        paddingBottom: layout.stage.paddingBottom,
    };

    const starsStyle: CSSProperties = {
        bottom: layout.stars.bottom,
        left: layout.stars.left,
        gap: layout.stars.gap,
        fontSize: layout.stars.fontSize,
    };

    return (
        <div
            className="no-select relative flex min-h-dvh flex-col overflow-hidden"
            style={rootStyle}
        >
            <button
                type="button"
                onClick={onPause}
                aria-label="Pause game"
                className="absolute z-20 flex items-center justify-center rounded-full text-white shadow-md transition-transform active:scale-95"
                style={pauseStyle}
            >
                <Pause
                    className="fill-current"
                    style={{
                        width: layout.pause.iconSize,
                        height: layout.pause.iconSize,
                    }}
                />
            </button>

            {hint}

            <div
                className="flex min-h-0 flex-1 items-stretch"
                style={stageStyle}
            >
                {children}
            </div>

            <div
                className="absolute z-20 flex items-center"
                style={starsStyle}
                aria-label={`Progress: ${currentRound} of ${totalRounds}`}
            >
                {Array.from({ length: totalRounds }, (_, index) => {
                    const filled = index < currentRound;

                    return (
                        <span
                            key={index}
                            aria-hidden
                            className="leading-none transition-transform duration-300"
                            style={{
                                color: filled
                                    ? layout.stars.filledColor
                                    : layout.stars.emptyColor,
                                transform: filled ? 'scale(1)' : 'scale(0.95)',
                            }}
                        >
                            {filled ? '★' : '☆'}
                        </span>
                    );
                })}
            </div>

            {paused && (
                <div
                    className="absolute inset-0 z-40 flex items-center justify-center bg-[#1E3A5F]/70 px-6"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Game paused"
                >
                    <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-3xl bg-white px-8 py-10 shadow-xl">
                        <p className="text-2xl font-extrabold text-[#1E3A5F]">
                            Paused
                        </p>
                        <button
                            type="button"
                            onClick={onResume}
                            className="w-full rounded-2xl bg-[#58CC02] py-3.5 text-lg font-extrabold tracking-wide text-white uppercase shadow-[0_4px_0_#3F9100] transition-transform active:translate-y-0.5 active:shadow-[0_2px_0_#3F9100]"
                        >
                            Resume
                        </button>
                        <button
                            type="button"
                            onClick={onExit}
                            className="w-full rounded-2xl border-2 border-[#E5E5E5] bg-white py-3.5 text-lg font-extrabold tracking-wide text-[#3C3C3C] uppercase transition-transform active:scale-[0.98]"
                        >
                            Exit
                        </button>
                    </div>
                </div>
            )}

            <RotateLandscapeOverlay active={isPortrait} />
        </div>
    );
}
