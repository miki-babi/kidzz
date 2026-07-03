import { router } from '@inertiajs/react';
import { useState, useEffect, useCallback } from 'react';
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
   Duolingo-style Pattern Completion
   ─────────────────────────────────────────────
   Sequence row: uniform white square cards with flat border
   Question mark: dashed border card with light tint
   Choice cards: letterpress buttons with 4px bottom shadow
   Selection: blue border (#1CB0F6) + light blue tint
   ───────────────────────────────────────────── */

interface Round {
    seq: string[];
    answer: string;
    choices: string[];
}

const ROUNDS: Round[] = [
    {
        seq: ['🔴', '🔵', '🔴', '🔵'],
        answer: '🔴',
        choices: ['🔴', '🔵', '🟢'],
    },
    {
        seq: ['🟢', '🟢', '🟡', '🟢', '🟢'],
        answer: '🟡',
        choices: ['🔴', '🟡', '🟢'],
    },
    {
        seq: ['⭐', '🌙', '⭐', '🌙'],
        answer: '⭐',
        choices: ['🌙', '⭐', '☀️'],
    },
];

const CARD_CLASS =
    'flex size-20 items-center justify-center rounded-2xl border-2 border-[#E5E5E5] bg-white text-5xl';

const DASHED_CARD_CLASS =
    'flex size-20 items-center justify-center rounded-2xl border-2 border-dashed border-[#B8B8B8] bg-[#F5F5F5] text-4xl text-[#B8B8B8] sm:text-5xl';

const DEFAULT_HINT = 'Look at the repeating order and pick what comes next.';

export function Patterns() {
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
    const [round, setRound] = useState(0);
    const [selected, setSelected] = useState<string | null>(null);
    const [checkResult, setCheckResult] = useState<CheckResult>('idle');
    const [shake, setShake] = useState<string | null>(null);
    const [won, setWon] = useState(false);
    const startTime = useGameStartTime();
    const r = ROUNDS[round];
    const answerIndex = r.choices.findIndex((choice) => choice === r.answer);

    useEffect(() => {
        speak('What comes next?');
    }, [round]);

    const pick = useCallback((c: string) => {
        playPop();
        setSelected(c);
        setCheckResult('idle');
    }, []);

    const handleCheck = useCallback(() => {
        if (!selected) {
            return;
        }

        if (selected === r.answer) {
            playSuccess();
            setCheckResult('correct');
        } else {
            playWrong();
            setCheckResult('incorrect');
            setShake(selected);
            markLastFailedGame(game.routePath, game.name);
            setTimeout(() => setShake(null), 400);
        }
    }, [selected, r.answer, game.routePath, game.name]);

    const handleRetry = useCallback(() => {
        setSelected(null);
        setCheckResult('idle');
    }, []);

    const handleNext = useCallback(() => {
        if (round + 1 >= ROUNDS.length) {
            const duration = elapsedGameSeconds(startTime.current);
            completeGame('patterns', 'patterns', 100);
            router.post('/games/patterns/result', {
                score: 100,
                duration,
                hint_count: hintCount,
                retry_count: retryCount,
            });
            clearLastFailedGame();
            setTimeout(() => setWon(true), 400);
        } else {
            setSelected(null);
            setCheckResult('idle');
            setRound(round + 1);
        }
    }, [hintCount, retryCount, round, startTime]);

    return (
        <GameShell
            instruction="What comes next?"
            mascot="🦉"
            totalRounds={ROUNDS.length}
            currentRound={round + (checkResult === 'correct' ? 1 : 0)}
            checkEnabled={selected !== null}
            onCheck={handleCheck}
            checkResult={checkResult}
            correctAnswer={r.answer}
            onNext={handleNext}
            onRetry={handleRetry}
            onRetryTrack={registerRetry}
            hintText={hintText}
            hintContent={
                <div className="relative mx-auto w-full max-w-xs">
                    <p className="mb-2 text-xs font-bold text-[#777777]">
                        Demo: pick what comes next
                    </p>
                    <div className="mb-2 flex items-center justify-center gap-1.5">
                        {r.seq.slice(0, 4).map((symbol, index) => (
                            <span
                                key={`${symbol}-${index}`}
                                className="flex size-8 items-center justify-center rounded-lg border-2 border-[#E5E5E5] bg-white text-lg"
                            >
                                {symbol}
                            </span>
                        ))}
                        <span className="flex size-8 items-center justify-center rounded-lg border-2 border-dashed border-[#B8B8B8] bg-[#F5F5F5] text-sm font-black text-[#777777]">
                            ?
                        </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        {r.choices.map((choice) => (
                            <div
                                key={choice}
                                className={`flex aspect-square items-center justify-center rounded-xl border-2 text-3xl ${
                                    choice === r.answer
                                        ? 'border-[#1CB0F6] bg-[#DDF4FF]'
                                        : 'border-[#E5E5E5] bg-white'
                                }`}
                            >
                                {choice}
                            </div>
                        ))}
                    </div>

                    <span
                        className="hint-hand-demo hint-hand-tap bottom-1"
                        style={{
                            left: `${((answerIndex + 0.5) / r.choices.length) * 100}%`,
                        }}
                    >
                        👆
                    </span>
                </div>
            }
            hintVisible={hintVisible}
            onHintOpen={openHint}
            onHintClose={closeHint}
        >
            <div className="flex w-full max-w-xl flex-col items-center gap-8 sm:gap-10">
                {/* ═══ SEQUENCE ROW (Target Area) ═══ */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                    {r.seq.map((s, i) => (
                        <span key={i} className={CARD_CLASS}>
                            {s}
                        </span>
                    ))}

                    {/* Dashed "?" slot card */}
                    <span className={DASHED_CARD_CLASS}>
                        {selected ? selected : '?'}
                    </span>
                </div>

                {/* ═══ CHOICE CARDS (Tactile Blocks) ═══ */}
                <div className="flex gap-4">
                    {r.choices.map((c) => {
                        const isSelected = selected === c;

                        return (
                            <button
                                key={c}
                                onClick={() => pick(c)}
                                className={`flex size-24 items-center justify-center rounded-2xl border-2 text-6xl transition-all duration-150 active:scale-[0.95] ${
                                    isSelected
                                        ? 'border-[#1CB0F6] bg-[#DDF4FF] shadow-[0_4px_0_#0E7DB3]'
                                        : 'border-[#E5E5E5] bg-white shadow-[0_4px_0_#D0D0D0] hover:-translate-y-0.5 hover:shadow-[0_6px_0_#D0D0D0]'
                                } ${shake === c ? 'animate-wiggle' : ''}`}
                            >
                                {c}
                            </button>
                        );
                    })}
                </div>
            </div>

            {won && <RewardOverlay stars={3} gameRoute="patterns" />}
        </GameShell>
    );
}
