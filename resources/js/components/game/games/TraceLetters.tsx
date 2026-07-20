import { router } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import {
    gameChromeButtonImageClassName,
    gameChromeHintClassName,
    gameChromeHintPanelClearanceClassName,
} from '@/components/game/game-chrome';
import { RewardOverlay } from '@/components/game/RewardOverlay';
import { TracingGameShell } from '@/components/game/TracingGameShell';
import { TraceCanvas } from '@/components/game/tracing/TraceCanvas';
import { tracingShellLayout as layout } from '@/components/game/tracing/tracing-shell-layout';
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

    const canvasFrameStyle: CSSProperties = {
        maxWidth: layout.canvas.maxWidth,
        backgroundColor: layout.canvas.background,
        borderRadius: layout.canvas.borderRadius,
        boxShadow: `${layout.canvas.shadow}, 0 0 0 ${layout.canvas.ringWidth}px ${layout.canvas.ringColor}`,
    };

    return (
        <TracingGameShell
            totalRounds={glyphs.length}
            currentRound={completedRounds}
            instruction={instruction}
            glyphLabel={glyph.label}
            paused={paused}
            onPause={() => setPaused(true)}
            onResume={() => setPaused(false)}
            onExit={handleExit}
            hint={
                hintVisible ? (
                    <div
                        className={`absolute right-4 left-4 z-30 mx-auto max-w-lg rounded-2xl border-2 border-[#FFC800] bg-[#FFF8D6] px-4 py-3 ${gameChromeHintPanelClearanceClassName}`}
                    >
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
                    className={gameChromeHintClassName}
                >
                    <img
                        src="/asset/hint.png"
                        alt=""
                        className={gameChromeButtonImageClassName}
                        draggable={false}
                    />
                </button>
            )}

            <div
                className="aspect-square h-auto max-h-full w-auto max-w-full overflow-hidden"
                style={canvasFrameStyle}
            >
                <TraceCanvas
                    key={glyph.id}
                    glyph={glyph}
                    disabled={locked || paused}
                    onLetterComplete={handleLetterComplete}
                />
            </div>

            {won && <RewardOverlay stars={3} gameRoute={gameId} />}
        </TracingGameShell>
    );
}
