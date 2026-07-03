import { router } from '@inertiajs/react';
import { useState, useEffect, useCallback } from 'react';
import { useGamePlay } from '@/components/game/game-play-context';
import { GameShell } from '@/components/game/GameShell';
import type { CheckResult } from '@/components/game/GameShell';
import { RewardOverlay } from '@/components/game/RewardOverlay';
import { useGameHint } from '@/hooks/use-game-hint';
import { playPop, playSuccess, playWrong, speak } from '@/lib/feedback';
import { markLastFailedGame, clearLastFailedGame } from '@/lib/game-session';
import { elapsedGameSeconds, useGameStartTime } from '@/lib/game-timing';
import { completeGame } from '@/lib/store';

const FACES = [
    { key: 'happy', emoji: '🙂', name: 'happy' },
    { key: 'sad', emoji: '😢', name: 'sad' },
    { key: 'angry', emoji: '😡', name: 'angry' },
    { key: 'scared', emoji: '😨', name: 'scared' },
];

const ROUNDS = ['happy', 'sad', 'angry'];

const DEFAULT_HINT = 'Look at the face expression and match the emotion name.';

export function Emotions() {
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
    const target = ROUNDS[round];
    const targetIndex = FACES.findIndex((face) => face.key === target);

    useEffect(() => {
        speak(`Tap the ${target} face`);
    }, [target]);

    const pick = useCallback((key: string) => {
        playPop();
        setSelected(key);
        setCheckResult('idle');
    }, []);

    const handleCheck = useCallback(() => {
        if (!selected) {
            return;
        }

        if (selected === target) {
            playSuccess();
            setCheckResult('correct');
        } else {
            playWrong();
            setCheckResult('incorrect');
            setShake(selected);
            markLastFailedGame(game.routePath, game.name);
            setTimeout(() => setShake(null), 400);
        }
    }, [selected, target, game.routePath, game.name]);

    const handleRetry = useCallback(() => {
        setSelected(null);
        setCheckResult('idle');
    }, []);

    const handleNext = useCallback(() => {
        if (round + 1 >= ROUNDS.length) {
            const duration = elapsedGameSeconds(startTime.current);
            completeGame('emotions', 'social', 100);
            router.post('/games/emotions/result', {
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
            instruction={`Tap the ${target} face`}
            totalRounds={ROUNDS.length}
            currentRound={round + (checkResult === 'correct' ? 1 : 0)}
            checkEnabled={selected !== null}
            onCheck={handleCheck}
            checkResult={checkResult}
            correctAnswer={FACES.find((f) => f.key === target)?.emoji ?? ''}
            onNext={handleNext}
            onRetry={handleRetry}
            onRetryTrack={registerRetry}
            hintText={hintText}
            hintContent={
                <div className="relative mx-auto w-full max-w-xs">
                    <p className="mb-2 text-xs font-bold text-[#777777]">
                        Demo: tap the {target} face
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                        {FACES.map((face) => (
                            <div
                                key={face.key}
                                className={`flex aspect-square items-center justify-center rounded-xl border-2 text-2xl ${
                                    face.key === target
                                        ? 'border-[#1CB0F6] bg-[#DDF4FF]'
                                        : 'border-[#E5E5E5] bg-white'
                                }`}
                            >
                                {face.emoji}
                            </div>
                        ))}
                    </div>

                    <span
                        className="hint-hand-demo hint-hand-tap bottom-1"
                        style={{
                            left: `${((targetIndex + 0.5) / FACES.length) * 100}%`,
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
            <div className="grid w-full max-w-md grid-cols-2 gap-3 sm:gap-4">
                {FACES.map((f) => {
                    const isSelected = selected === f.key;

                    return (
                        <button
                            key={f.key}
                            onClick={() => pick(f.key)}
                            className={`flex aspect-square w-full max-w-[9rem] items-center justify-center justify-self-center rounded-2xl border-2 text-5xl transition-all duration-150 active:scale-[0.95] sm:max-w-none sm:text-7xl ${
                                isSelected
                                    ? 'border-[#1CB0F6] bg-[#DDF4FF] shadow-[0_4px_0_#0E7DB3]'
                                    : 'border-[#E5E5E5] bg-white shadow-[0_4px_0_#D0D0D0] hover:-translate-y-0.5 hover:shadow-[0_6px_0_#D0D0D0]'
                            } ${shake === f.key ? 'animate-wiggle' : ''}`}
                        >
                            {f.emoji}
                        </button>
                    );
                })}
            </div>

            {won && <RewardOverlay stars={3} gameRoute="emotions" />}
        </GameShell>
    );
}
