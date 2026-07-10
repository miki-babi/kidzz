import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { RotateLandscapeOverlay } from '@/components/kid/rotate-landscape-overlay';
import { useKidOrientation } from '@/hooks/use-kid-orientation';

/* ─────────────────────────────────────────────
   Duolingo Three-Tier Lesson Shell
   ─────────────────────────────────────────────
   1. Top Header : close (✕) + progress bar + lives
   2. Content    : mascot speech bubble + arena area
   3. Sticky Footer : check / correct / incorrect bar
   ───────────────────────────────────────────── */

export type CheckResult = 'idle' | 'correct' | 'incorrect';

const MISSES_BEFORE_HINT = 3;

interface GameShellProps {
    /** Short lesson title (not shown prominently, used for meta) */
    title?: string;
    /** Instruction text that goes in the speech bubble */
    instruction: string;
    /** Mascot element shown on the left of the speech bubble */
    mascot?: ReactNode;
    /* Progress tracking */
    totalRounds: number;
    currentRound: number;
    /** Optional lives counter (shows heart on the right) */
    lives?: number;
    /** The game content */
    children: ReactNode;
    /* Check bar state */
    /** True when user has made a selection and CHECK should be enabled */
    checkEnabled: boolean;
    /** Callback when the user clicks CHECK */
    onCheck: () => void;
    /** The current result state of the last check */
    checkResult: CheckResult;
    /** Text to display as the correct answer when the user got it wrong */
    correctAnswer?: string;
    /** Callback for the CONTINUE button after a correct answer */
    onNext: () => void;
    /** Callback to retry the same round after an incorrect answer */
    onRetry?: () => void;
    /** Callback when a retry attempt is made */
    onRetryTrack?: () => void;
    /** If true, the game is over and we show final actions (pass-through) */
    done?: boolean;
    /** Hint text shown when the hint button is tapped */
    hintText?: string;
    /** Optional rich hint content rendered by each game */
    hintContent?: ReactNode;
    /** Whether the hint panel is visible */
    hintVisible?: boolean;
    /** Open the hint panel */
    onHintOpen?: () => void;
    /** Close the hint panel */
    onHintClose?: () => void;
}

export function GameShell({
    instruction,
    totalRounds,
    currentRound,
    lives,
    children,
    checkEnabled,
    onCheck,
    checkResult,
    onNext,
    onRetry,
    onRetryTrack,
    hintText,
    hintContent,
    hintVisible = false,
    onHintOpen,
    onHintClose,
}: GameShellProps) {
    const [resultVisible, setResultVisible] = useState(false);
    const missStreakRef = useRef(0);
    const previousCheckResultRef = useRef<CheckResult>(checkResult);
    const { isPortrait } = useKidOrientation('landscape');

    useEffect(() => {
        if (checkResult === 'idle') {
            return;
        }

        const t = setTimeout(() => setResultVisible(true), 50);

        return () => {
            clearTimeout(t);
            setResultVisible(false);
        };
    }, [checkResult]);

    useEffect(() => {
        if (previousCheckResultRef.current === checkResult) {
            return;
        }

        if (checkResult === 'correct') {
            missStreakRef.current = 0;
        }

        if (checkResult === 'incorrect') {
            missStreakRef.current += 1;

            if (
                missStreakRef.current === MISSES_BEFORE_HINT &&
                onHintOpen &&
                (hintText || hintContent)
            ) {
                onHintOpen();
            }
        }

        previousCheckResultRef.current = checkResult;
    }, [checkResult, hintContent, hintText, onHintOpen]);

    const progressPct =
        totalRounds > 0
            ? Math.round(
                  (Math.min(currentRound, totalRounds) / totalRounds) * 100,
              )
            : 0;

    const handleRetry = onRetry ?? onNext;

    const handleRetryClick = (): void => {
        onRetryTrack?.();
        handleRetry();
    };

    const handleCheckClick = (): void => {
        if (hintVisible && onHintClose) {
            onHintClose();
        }

        onCheck();
    };

    return (
        <div className="no-select flex min-h-dvh flex-col bg-[#FAFAFA]">
            {/* ═══ HEADER ═══ */}
            <header className="flex items-center gap-2 px-3 pt-3 pb-2 sm:gap-3 sm:px-4 sm:pt-4">
                <a
                    href="/dashboard"
                    aria-label="Close lesson"
                    className="flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white text-xl font-bold text-[#3C3C3C] transition-all duration-100 hover:border-[#FF4B4B] hover:text-[#FF4B4B] active:scale-[0.93] sm:size-12 sm:text-2xl"
                >
                    ✕
                </a>

                <div className="flex-1">
                    <div className="progress-duo">
                        <div
                            className="bg-[#58CC02] transition-all duration-500 ease-out"
                            style={{ width: `${progressPct}%` }}
                        />
                    </div>
                </div>

                {onHintOpen && (hintText || hintContent) && (
                    <button
                        type="button"
                        onClick={onHintOpen}
                        aria-label="Show hint"
                        className="flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#FFC800] bg-[#FFF8D6] text-xl transition-all active:scale-[0.93] sm:size-12"
                    >
                        💡
                    </button>
                )}

                {lives !== undefined && (
                    <div className="flex shrink-0 items-center gap-1 rounded-xl border-2 border-[#E5E5E5] bg-white px-2.5 py-1.5 sm:gap-1.5 sm:px-3 sm:py-2">
                        <span className="text-lg sm:text-xl">❤️</span>
                        <span className="text-sm font-extrabold text-[#FF4B4B] sm:text-base">
                            {lives}
                        </span>
                    </div>
                )}
            </header>

            {hintVisible && (hintText || hintContent) && (
                <div className="mx-3 mb-2 rounded-2xl border-2 border-[#FFC800] bg-[#FFF8D6] px-4 py-3 sm:mx-4">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 space-y-3">
                            {hintContent && (
                                <div className="rounded-xl border-2 border-[#FFE082] bg-white/60 p-3">
                                    {hintContent}
                                </div>
                            )}

                            {hintText && (
                                <p className="whitespace-pre-line text-sm font-bold text-[#3C3C3C] sm:text-base">
                                    <span className="mr-1">💡</span>
                                    {hintText}
                                </p>
                            )}
                        </div>

                        {onHintClose && (
                            <button
                                type="button"
                                onClick={onHintClose}
                                aria-label="Close hint"
                                className="shrink-0 text-sm font-black text-[#777777]"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* ═══ PROMPT / SPEECH BUBBLE ═══ */}
            <div className="flex items-start gap-2 px-3 py-2 sm:gap-3 sm:px-4 sm:py-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-[#E5E5E5] bg-white sm:size-14">
                    <img
                        src="/asset/maskot/maskot_head.png"
                        alt="Maskot"
                        className="h-8 w-8 object-contain sm:h-10 sm:w-10"
                        onError={(e) => {
                            e.currentTarget.style.display = 'none';
                        }}
                    />
                </div>

                <div className="speech-bubble relative max-w-[calc(100%-3.5rem)] rounded-2xl border-2 border-[#E5E5E5] bg-white px-4 py-3 sm:max-w-[calc(100%-4rem)] sm:px-5 sm:py-3.5">
                    <p className="text-lg leading-tight font-extrabold text-[#3C3C3C] sm:text-xl">
                        {instruction}
                    </p>
                </div>
            </div>

            {/* ═══ MAIN CONTENT AREA ═══ */}
            <main className="flex flex-1 flex-col items-center overflow-y-auto px-3 py-3 sm:px-4 sm:py-4">
                {children}
            </main>

            {/* ═══ STICKY FOOTER — CHECK BAR ═══ */}
            <div className="sticky bottom-0 z-30 border-t-2 border-[#E5E5E5] bg-white px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4 sm:py-4">
                {checkResult === 'idle' && (
                    <button
                        onClick={handleCheckClick}
                        disabled={!checkEnabled}
                        className={`w-full rounded-2xl py-3.5 text-center text-base font-extrabold tracking-wide uppercase transition-all duration-150 active:scale-[0.97] sm:py-4 sm:text-lg ${
                            checkEnabled
                                ? 'btn-duo-green cursor-pointer'
                                : 'cursor-not-allowed bg-[#E5E5E5] text-[#A0A0A0]'
                        }`}
                    >
                        Check
                    </button>
                )}

                {checkResult === 'correct' && resultVisible && (
                    <div className="flex flex-col items-center gap-3">
                        <div className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#D7FFB8] py-3.5 sm:py-4">
                            <span className="text-2xl sm:text-3xl">🎉</span>
                            <span className="text-xl font-extrabold text-[#58CC02] sm:text-2xl">
                                Excellent!
                            </span>
                        </div>
                        <button
                            onClick={onNext}
                            className="btn-duo-green w-full cursor-pointer py-3.5 text-base font-extrabold tracking-wide uppercase sm:py-4 sm:text-lg"
                        >
                            Continue
                        </button>
                    </div>
                )}

                {checkResult === 'incorrect' && resultVisible && (
                    <div className="flex flex-col items-center gap-3">
                        <div className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#FFDFDF] py-3.5 sm:py-4">
                            <span className="text-xl font-extrabold text-[#FF4B4B] sm:text-2xl">
                                Not quite — try again!
                            </span>
                        </div>
                        <button
                            onClick={handleRetryClick}
                            className="w-full cursor-pointer rounded-2xl border-2 border-[#FF4B4B] bg-[#FF4B4B] py-3.5 text-base font-extrabold tracking-wide text-white uppercase transition-all duration-150 hover:bg-[#F03B3B] active:scale-[0.97] sm:py-4 sm:text-lg"
                        >
                            Try Again
                        </button>
                    </div>
                )}
            </div>

            <RotateLandscapeOverlay active={isPortrait} />
        </div>
    );
}
