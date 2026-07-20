import type { CSSProperties, ReactNode } from 'react';
import { emotionsShellLayout as layout } from '@/components/game/emotions/emotions-shell-layout';
import {
    gameChromeButtonImageClassName,
    gameChromePauseClassName,
    gameChromeStageClearanceClassName,
} from '@/components/game/game-chrome';
import { GameProgressBar } from '@/components/game/GameProgressBar';
import { RotateLandscapeOverlay } from '@/components/kid/rotate-landscape-overlay';
import { useKidOrientation } from '@/hooks/use-kid-orientation';

interface EmotionsGameShellProps {
    totalRounds: number;
    /** Number of rounds already completed. */
    currentRound: number;
    /** Current round instruction shown above the face grid. */
    instruction: string;
    paused: boolean;
    onPause: () => void;
    onResume: () => void;
    onExit: () => void;
    children: ReactNode;
    /** Optional hint panel content shown above the playfield. */
    hint?: ReactNode;
}

export function EmotionsGameShell({
    totalRounds,
    currentRound,
    instruction,
    paused,
    onPause,
    onResume,
    onExit,
    children,
    hint,
}: EmotionsGameShellProps) {
    const { isPortrait } = useKidOrientation('landscape');

    const stageStyle: CSSProperties = {
        paddingBottom: layout.stage.paddingBottom,
        paddingLeft: layout.stage.paddingX,
        paddingRight: layout.stage.paddingX,
    };

    const progressStyle: CSSProperties = {
        bottom: layout.progress.bottom,
        height: layout.progress.height,
        width: layout.progress.width,
    };

    return (
        <div
            className="kid-game-shell-bg no-select relative flex h-dvh max-h-dvh w-full flex-col overflow-hidden"
            style={{ backgroundImage: 'url(/asset/game-bg.png)' }}
        >
            <button
                type="button"
                onClick={onPause}
                aria-label="Pause game"
                className={gameChromePauseClassName}
            >
                <img
                    src="/asset/pause.png"
                    alt=""
                    className={gameChromeButtonImageClassName}
                    draggable={false}
                />
            </button>

            {hint}

            <div
                className={`flex min-h-0 flex-1 flex-col items-center justify-center gap-4 overflow-hidden ${gameChromeStageClearanceClassName}`}
                style={stageStyle}
            >
                <p className="max-w-xl px-4 text-center text-lg font-extrabold text-white drop-shadow-sm sm:text-2xl">
                    {instruction}
                </p>
                {children}
            </div>

            <GameProgressBar
                current={currentRound}
                total={totalRounds}
                style={progressStyle}
            />

            {paused && (
                <div
                    className="absolute inset-0 z-40 flex items-center justify-center bg-[#2D2460]/70 px-6"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Game paused"
                >
                    <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-3xl bg-white px-8 py-10 shadow-xl">
                        <p className="text-2xl font-extrabold text-[#2D2460]">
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
