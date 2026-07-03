import { router } from '@inertiajs/react';
import { useState, useEffect, useCallback } from 'react';
import type { CSSProperties } from 'react';
import { useGamePlay } from '@/components/game/game-play-context';
import { GameShell } from '@/components/game/GameShell';
import type { CheckResult } from '@/components/game/GameShell';
import { RewardOverlay } from '@/components/game/RewardOverlay';
import { useGameHint } from '@/hooks/use-game-hint';
import { playPop, playSuccess, playWrong, speak } from '@/lib/feedback';
import { clearLastFailedGame, markLastFailedGame } from '@/lib/game-session';
import { elapsedGameSeconds, useGameStartTime } from '@/lib/game-timing';
import { completeGame } from '@/lib/store';

/* ─────────────────────────────────────────────
   Duolingo-style Sequential Ordering
   ─────────────────────────────────────────────
   Cards: rectangular with 16px radius, 4px bottom shadow
   Content: numbered badge | icon frame | bold left-aligned text
   Selected card: blue border + light blue tint
   ───────────────────────────────────────────── */

interface Step {
    key: string;
    emoji: string;
    label: string;
}

// correct order top-to-bottom
const STEPS: Step[] = [
    { key: 'pick', emoji: '🪥', label: 'Pick Brush' },
    { key: 'paste', emoji: '🧴', label: 'Add Paste' },
    { key: 'brush', emoji: '😬', label: 'Brush Teeth' },
    { key: 'rinse', emoji: '🚿', label: 'Rinse' },
];

function shuffle<T>(a: T[]): T[] {
    return [...a].sort(() => Math.random() - 0.5);
}

const DEFAULT_HINT = 'Tap the same cards in order from 1 to 4.';
const HINT_CARD_HEIGHT = 80;
const HINT_CARD_GAP = 12;
const HINT_PATH_X = 16;
const HINT_STEP_DURATION = 1.7;
const HINT_CYCLE_PADDING = 1.4;
const HINT_DEMO_REPEATS = 3;

export function Sequencing() {
    const game = useGamePlay();
    const {
        hintText,
        hintVisible,
        openHint,
        closeHint,
        registerRetry,
        hintCount,
        retryCount,
    } = useGameHint(DEFAULT_HINT);
    const [pool] = useState(() => shuffle(STEPS));
    const [order, setOrder] = useState<string[]>([]);
    const [checkResult, setCheckResult] = useState<CheckResult>('idle');
    const [shake, setShake] = useState<string | null>(null);
    const [won, setWon] = useState(false);
    const [hintReplayKey, setHintReplayKey] = useState(0);
    const startTime = useGameStartTime();

    useEffect(() => {
        speak('Put the steps in the right order');
    }, []);

    const tap = useCallback(
        (step: Step) => {
            if (order.includes(step.key) || checkResult !== 'idle') {
                return;
            }

            playPop();
            const expected = STEPS[order.length].key;

            if (step.key === expected) {
                playSuccess();
                const next = [...order, step.key];
                setOrder(next);
            } else {
                playWrong();
                setShake(step.key);
                setTimeout(() => setShake(null), 400);
            }
        },
        [order, checkResult],
    );

    const handleCheck = useCallback(() => {
        if (order.length < STEPS.length) {
            return;
        }

        // All placed correctly - check if any wrong
        const allCorrect = order.every((key, i) => key === STEPS[i].key);

        if (allCorrect) {
            playSuccess();
            setCheckResult('correct');
            const duration = elapsedGameSeconds(startTime.current);
            completeGame('sequencing', 'sequencing', 100);
            router.post('/games/sequencing/result', {
                score: 100,
                duration,
                hint_count: hintCount,
                retry_count: retryCount,
            });
            clearLastFailedGame();
            setTimeout(() => setWon(true), 500);
        } else {
            playWrong();
            setCheckResult('incorrect');
            markLastFailedGame(game.routePath, game.name);
        }
    }, [hintCount, retryCount, order, startTime, game.routePath, game.name]);

    const handleRetry = useCallback(() => {
        setOrder([]);
        setCheckResult('idle');
    }, []);

    const handleNext = useCallback(() => {
        clearLastFailedGame();
    }, []);

    const replayHintDemo = useCallback(() => {
        setHintReplayKey((key) => key + 1);
    }, []);

    const allPlaced = order.length >= STEPS.length;
    const hintPathHeight =
        pool.length * HINT_CARD_HEIGHT + Math.max(pool.length - 1, 0) * HINT_CARD_GAP;
    const hintPathPoints = STEPS.map((step, index) => {
        const cardIndex = pool.findIndex((poolStep) => poolStep.key === step.key);

        return {
            x: HINT_PATH_X,
            y: cardIndex * (HINT_CARD_HEIGHT + HINT_CARD_GAP) + HINT_CARD_HEIGHT / 2,
            order: index + 1,
        };
    }).filter((point) => point.y >= 0);
    const hintPathPolyline = hintPathPoints
        .map((point) => `${point.x},${point.y}`)
        .join(' ');
    const hintMotionPath = hintPathPoints
        .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
        .join(' ');
    const hintCycleDuration = STEPS.length * HINT_STEP_DURATION + HINT_CYCLE_PADDING;
    const hintStepAnimationStyle = (stepOrder: number): CSSProperties => ({
        animationDelay: `${(stepOrder - 1) * HINT_STEP_DURATION}s`,
        animationDuration: `${hintCycleDuration}s`,
        animationIterationCount: HINT_DEMO_REPEATS,
    });

    return (
        <GameShell
            instruction="Put the steps in the right order"
            mascot="🦉"
            totalRounds={1}
            currentRound={allPlaced ? 1 : 0}
            checkEnabled={allPlaced}
            onCheck={handleCheck}
            checkResult={checkResult}
            correctAnswer={STEPS.map((s) => s.label).join(' → ')}
            onNext={handleNext}
            onRetry={handleRetry}
            onRetryTrack={registerRetry}
            hintText={hintText}
            hintContent={
                <div className="mx-auto w-full max-w-md">
                    <div className="mb-2 flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[#777777]">
                            Demo plays 3 times. Follow 1 → 4.
                        </p>
                        <button
                            type="button"
                            onClick={replayHintDemo}
                            className="rounded-lg border border-[#A6DFFF] bg-white px-2 py-1 text-[11px] font-black text-[#0E7DB3] transition-all hover:bg-[#EAF7FF] active:scale-[0.97]"
                        >
                            Replay Demo
                        </button>
                    </div>
                    <div key={hintReplayKey} className="flex w-full gap-2">
                        <div className="flex-1 space-y-3">
                            {pool.map((step) => {
                                const stepOrder =
                                    STEPS.findIndex(
                                        (orderedStep) => orderedStep.key === step.key,
                                    ) + 1;
                                const animationStyle =
                                    hintStepAnimationStyle(stepOrder);

                                return (
                                    <div
                                        key={step.key}
                                        className="hint-sequencing-demo-card flex min-h-[80px] w-full items-center gap-4 rounded-2xl border-2 border-[#E5E5E5] bg-white px-4 py-3 text-left shadow-[0_4px_0_#D0D0D0]"
                                        style={animationStyle}
                                    >
                                        <span
                                            className="hint-sequencing-demo-badge relative flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-[#E5E5E5] bg-white"
                                            style={animationStyle}
                                        >
                                            <span
                                                className="hint-sequencing-demo-badge-off text-lg font-extrabold text-[#B8B8B8]"
                                                style={animationStyle}
                                            >
                                                {'—'}
                                            </span>
                                            <span
                                                className="hint-sequencing-demo-badge-on absolute inset-0 flex items-center justify-center text-lg font-extrabold text-white"
                                                style={animationStyle}
                                            >
                                                {stepOrder}
                                            </span>
                                        </span>
                                        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white text-3xl">
                                            {step.emoji}
                                        </span>
                                        <span className="flex-1 text-left text-lg font-bold text-[#3C3C3C]">
                                            {step.label}
                                        </span>
                                        <span
                                            className="hint-sequencing-demo-check text-2xl text-[#1CB0F6]"
                                            style={animationStyle}
                                        >
                                            ✓
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                        <div
                            className="relative w-8 shrink-0"
                            style={{ height: `${hintPathHeight}px` }}
                        >
                            <svg
                                className="pointer-events-none absolute inset-0"
                                width="32"
                                height={hintPathHeight}
                                viewBox={`0 0 32 ${hintPathHeight}`}
                                aria-hidden="true"
                            >
                                <polyline
                                    points={hintPathPolyline}
                                    fill="none"
                                    stroke="#9DDCFF"
                                    strokeWidth="2.5"
                                    strokeDasharray="2 7"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                            {hintPathPoints.map((point) => (
                                <span
                                    key={`path-step-${point.order}`}
                                    className="absolute left-4 flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#8CC7F3] bg-[#1CB0F6] text-[10px] font-black text-white"
                                    style={{ top: `${point.y}px` }}
                                >
                                    {point.order}
                                </span>
                            ))}
                            {hintMotionPath !== '' && (
                                <span
                                    className="hint-hand-demo hint-hand-follow-path left-0 top-0"
                                    style={
                                        {
                                            offsetPath: `path("${hintMotionPath}")`,
                                            animationDuration: `${hintCycleDuration}s`,
                                            animationIterationCount: HINT_DEMO_REPEATS,
                                        } as CSSProperties
                                    }
                                >
                                    👆
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            }
            hintVisible={hintVisible}
            onHintOpen={openHint}
            onHintClose={closeHint}
        >
            <div className="flex w-full max-w-md flex-col gap-3">
                {pool.map((s) => {
                    const idx = order.indexOf(s.key);
                    const placed = idx >= 0;

                    return (
                        <button
                            key={s.key}
                            onClick={() => tap(s)}
                            disabled={checkResult !== 'idle'}
                            className={`flex min-h-[80px] w-full items-center gap-4 rounded-2xl border-2 bg-white px-4 py-3 text-left transition-all duration-150 active:scale-[0.98] ${
                                placed
                                    ? 'border-[#1CB0F6] bg-[#DDF4FF] shadow-[0_4px_0_#0E7DB3]'
                                    : 'border-[#E5E5E5] shadow-[0_4px_0_#D0D0D0] hover:-translate-y-0.5 hover:shadow-[0_6px_0_#D0D0D0]'
                            } ${shake === s.key ? 'animate-wiggle' : ''} ${
                                checkResult !== 'idle'
                                    ? 'pointer-events-none opacity-70'
                                    : ''
                            }`}
                        >
                            {/* Numbered Index Badge */}
                            <span
                                className={`flex size-10 shrink-0 items-center justify-center rounded-full text-lg font-extrabold transition-all ${
                                    placed
                                        ? 'bg-[#1CB0F6] text-white shadow-[inset_0_-2px_0_#0E7DB3]'
                                        : 'border-2 border-[#E5E5E5] bg-white text-[#B8B8B8]'
                                }`}
                            >
                                {placed ? idx + 1 : '—'}
                            </span>

                            {/* Icon Frame */}
                            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white text-3xl">
                                {s.emoji}
                            </span>

                            {/* Label */}
                            <span className="flex-1 text-left text-lg font-bold text-[#3C3C3C]">
                                {s.label}
                            </span>

                            {/* Placed check */}
                            {placed && (
                                <span className="text-2xl text-[#1CB0F6]">
                                    ✓
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {won && <RewardOverlay stars={3} gameRoute="sequencing" />}
        </GameShell>
    );
}
