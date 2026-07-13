import { router } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { MatchingGameShell } from '@/components/game/MatchingGameShell';
import { RewardOverlay } from '@/components/game/RewardOverlay';
import { TraceCanvas } from '@/components/game/tracing/TraceCanvas';
import { matchingShellLayout as layout } from '@/components/game/matching/matching-shell-layout';
import type { Glyph } from '@/data/glyphs/trace-glyphs';
import { useGameCompletion } from '@/hooks/use-game-completion';
import { useGameHint } from '@/hooks/use-game-hint';
import { useGameVoice } from '@/hooks/use-game-voice';
import { playPop, playSuccess } from '@/lib/feedback';
import { clearLastFailedGame } from '@/lib/game-session';
import { useGameStartTime } from '@/lib/game-timing';
import { dashboard } from '@/routes';

type TraceLettersProps = {
    gameId: string;
    skill: string;
    instruction: string;
    glyphs: Glyph[];
    hint: string;
};

export function TraceLetters({
    gameId,
    skill,
    instruction,
    glyphs,
    hint,
}: TraceLettersProps) {
    const {
        hintText,
        hintVisible,
        openHint,
        closeHint,
        hintCount,
        retryCount,
    } = useGameHint(hint);
    const { prompt } = useGameVoice();
    const [roundIndex, setRoundIndex] = useState(0);
    const [completedRounds, setCompletedRounds] = useState(0);
    const [locked, setLocked] = useState(false);
    const [paused, setPaused] = useState(false);
    const [won, setWon] = useState(false);
    const startTime = useGameStartTime();
    const complete = useGameCompletion(
        gameId,
        skill,
        hintCount,
        retryCount,
        startTime,
    );

    const glyph = glyphs[roundIndex];

    useEffect(() => {
        if (!glyph) {
            return;
        }

        // Letter/fidel clips only — do not fall back to bilingual instruction.
        prompt(glyph.id, glyph.label);
    }, [glyph, prompt]);

    const handleLetterComplete = useCallback(() => {
        if (!glyph || locked) {
            return;
        }

        playSuccess();
        setLocked(true);
        const nextCompleted = completedRounds + 1;
        setCompletedRounds(nextCompleted);

        window.setTimeout(() => {
            if (nextCompleted >= glyphs.length) {
                complete(100);
                clearLastFailedGame();
                setWon(true);

                return;
            }

            playPop();
            setRoundIndex((index) => index + 1);
            setLocked(false);
        }, 500);
    }, [glyph, locked, completedRounds, glyphs.length, complete]);

    const handleExit = useCallback(() => {
        router.visit(dashboard.url());
    }, []);

    if (!glyph) {
        return null;
    }

    return (
        <MatchingGameShell
            totalRounds={glyphs.length}
            currentRound={completedRounds}
            paused={paused}
            onPause={() => setPaused(true)}
            onResume={() => setPaused(false)}
            onExit={handleExit}
            hint={
                hintVisible ? (
                    <div className="absolute top-20 right-4 left-4 z-30 mx-auto max-w-lg rounded-2xl border-2 border-[#FFC800] bg-[#FFF8D6] px-4 py-3 sm:top-24">
                        <div className="flex items-start justify-between gap-3">
                            <p className="text-sm font-bold text-[#3C3C3C] sm:text-base">
                                <span className="mr-1">💡</span>
                                {hintText}
                            </p>
                            <button
                                type="button"
                                onClick={closeHint}
                                aria-label="Close hint"
                                className="shrink-0 text-sm font-black text-[#777777]"
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                ) : null
            }
        >
            {!hintVisible && (
                <button
                    type="button"
                    onClick={openHint}
                    aria-label="Show hint"
                    className="absolute z-20 flex items-center justify-center rounded-full border-2 border-[#FFC800] bg-[#FFF8D6] text-xl transition-transform active:scale-95"
                    style={{
                        top: layout.hint.top,
                        right: layout.hint.right,
                        width: layout.hint.size,
                        height: layout.hint.size,
                    }}
                >
                    💡
                </button>
            )}

            <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-3 px-4 pb-16 sm:px-8">
                <p className="text-center text-lg font-extrabold text-[#1E3A5F] sm:text-xl">
                    {instruction}:{' '}
                    <span className="text-2xl sm:text-3xl">{glyph.label}</span>
                </p>
                <div className="aspect-square w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-[0_8px_0_rgba(0,0,0,0.08)] ring-4 ring-white/80">
                    <TraceCanvas
                        key={glyph.id}
                        glyph={glyph}
                        disabled={locked || paused}
                        onLetterComplete={handleLetterComplete}
                    />
                </div>
            </div>

            {won && <RewardOverlay stars={3} gameRoute={gameId} />}
        </MatchingGameShell>
    );
}
