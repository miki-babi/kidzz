import { router } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import {
    gameChromeButtonImageClassName,
    gameChromeHintClassName,
} from '@/components/game/game-chrome';
import { RewardOverlay } from '@/components/game/RewardOverlay';
import { TracingGameShell } from '@/components/game/TracingGameShell';
import { TraceCanvas } from '@/components/game/tracing/TraceCanvas';
import { tracingShellLayout as layout } from '@/components/game/tracing/tracing-shell-layout';
import { useGameCompletion } from '@/hooks/use-game-completion';
import { useGameHint } from '@/hooks/use-game-hint';
import { useGameVoice } from '@/hooks/use-game-voice';
import { playAudioUrl, playPop, playSuccess } from '@/lib/feedback';
import { clearLastFailedGame } from '@/lib/game-session';
import { useGameStartTime } from '@/lib/game-timing';
import { dashboard } from '@/routes';
import type { TracingRound } from '@/types/tracing';

type TraceLettersProps = {
    gameId: string;
    skill: string;
    instruction: string;
    rounds: TracingRound[];
    hitRadius?: number;
    hint: string;
    preview?: boolean;
    onExit?: () => void;
};

export function TraceLetters({
    gameId,
    skill,
    instruction,
    rounds,
    hitRadius = 12,
    hint,
    preview = false,
    onExit,
}: TraceLettersProps) {
    const {
        demoPlaying,
        openHint,
        endDemo,
        hintCount,
        retryCount,
    } = useGameHint(hint);
    const { prompt, resolveClip } = useGameVoice();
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

    const round = rounds[roundIndex];

    useEffect(() => {
        if (!round) {
            return;
        }

        const url = resolveClip(round.voice);

        if (url) {
            playAudioUrl(url);

            return;
        }

        prompt(round.id, round.label);
    }, [round, prompt, resolveClip]);

    const handleLetterComplete = useCallback(() => {
        if (!round || locked) {
            return;
        }

        playSuccess();
        setLocked(true);
        const nextCompleted = completedRounds + 1;
        setCompletedRounds(nextCompleted);

        window.setTimeout(() => {
            if (nextCompleted >= rounds.length) {
                if (!preview) {
                    complete(100);
                    clearLastFailedGame();
                }

                setWon(true);

                return;
            }

            playPop();
            setRoundIndex((index) => index + 1);
            setLocked(false);
        }, 500);
    }, [round, locked, completedRounds, rounds.length, complete, preview]);

    const handleExit = useCallback(() => {
        if (onExit) {
            onExit();

            return;
        }

        router.visit(dashboard.url());
    }, [onExit]);

    if (!round) {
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
            totalRounds={rounds.length}
            currentRound={completedRounds}
            instruction={instruction}
            glyphLabel={round.label}
            paused={paused}
            onPause={() => setPaused(true)}
            onResume={() => setPaused(false)}
            onExit={handleExit}
        >
            {!demoPlaying && (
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
                    key={round.id}
                    round={round}
                    hitRadius={hitRadius}
                    disabled={locked || paused}
                    demoPlaying={demoPlaying}
                    onDemoComplete={endDemo}
                    onLetterComplete={handleLetterComplete}
                />
            </div>

            {won && preview && (
                <div
                    className="fixed inset-0 z-50 grid place-items-center bg-[#1E3A5F]/45 px-6"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Preview complete"
                >
                    <div className="rounded-3xl bg-white px-8 py-7 text-center shadow-2xl">
                        <p className="text-4xl" aria-hidden="true">
                            🎉
                        </p>
                        <p className="mt-2 text-2xl font-black text-[#1E3A5F]">
                            Preview complete
                        </p>
                        <p className="mt-1 font-bold text-slate-600">
                            Close this tab to return to the builder.
                        </p>
                        <button
                            type="button"
                            className="mt-4 rounded-full bg-[#1E3A5F] px-5 py-2 text-sm font-bold text-white"
                            onClick={handleExit}
                        >
                            Close preview
                        </button>
                    </div>
                </div>
            )}

            {won && !preview && <RewardOverlay stars={3} gameRoute={gameId} />}
        </TracingGameShell>
    );
}
