import { useState, useEffect, useRef } from 'react';
import { useGamePlay } from '@/components/game/game-play-context';
import { GameShell } from '@/components/game/GameShell';
import type { CheckResult } from '@/components/game/GameShell';
import { RewardOverlay } from '@/components/game/RewardOverlay';
import { useGameCompletion } from '@/hooks/use-game-completion';
import { useGameHint } from '@/hooks/use-game-hint';
import { useGameVoice } from '@/hooks/use-game-voice';
import { playPop } from '@/lib/feedback';
import { useGameStartTime } from '@/lib/game-timing';

const TARGET = 5;
const DEFAULT_HINT = 'Keep tapping the moving star until all stars are filled.';

export function TapStar() {
    useGamePlay();
    const { hintText, hintVisible, openHint, closeHint, hintCount, retryCount } =
        useGameHint(DEFAULT_HINT);
    const { instruction } = useGameVoice();
    const [count, setCount] = useState(0);
    const [pos, setPos] = useState({ x: 50, y: 50 });
    const [checkResult] = useState<CheckResult>('idle');
    const [won, setWon] = useState(false);
    const startTime = useGameStartTime();
    const complete = useGameCompletion(
        'tap-star',
        'attention',
        hintCount,
        retryCount,
        startTime,
    );
    const sparkRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        instruction('Tap the star');
    }, [instruction]);

    useEffect(() => {
        if (won) {
            return;
        }

        const t = setInterval(() => {
            setPos({ x: 15 + Math.random() * 70, y: 15 + Math.random() * 70 });
        }, 1600);

        return () => clearInterval(t);
    }, [won]);

    function tap() {
        playPop();
        const next = count + 1;
        setCount(next);
        setPos({ x: 15 + Math.random() * 70, y: 15 + Math.random() * 70 });

        if (next >= TARGET) {
            complete(100);
            setWon(true);
        }
    }

    return (
        <GameShell
            instruction="Tap the star! ⭐"
            mascot="🦉"
            totalRounds={TARGET}
            currentRound={count}
            checkEnabled={true}
            onCheck={() => {}}
            checkResult={checkResult}
            onNext={() => {}}
            hintText={hintText}
            hintContent={
                <div className="relative mx-auto w-full max-w-xs">
                    <p className="mb-2 text-xs font-bold text-[#777777]">
                        Demo: tap the moving star repeatedly
                    </p>
                    <div className="flex items-center justify-center gap-2 text-3xl">
                        <span className="opacity-60">⭐</span>
                        <span>⭐</span>
                        <span className="opacity-60">⭐</span>
                    </div>
                    <span className="hint-hand-demo hint-hand-tap top-1/2 left-1/2">
                        👆
                    </span>
                </div>
            }
            hintVisible={hintVisible}
            onHintOpen={openHint}
            onHintClose={closeHint}
        >
            <div className="text-star mb-6 text-3xl font-extrabold">
                {'⭐'.repeat(count)}
                <span className="opacity-20">
                    {'⭐'.repeat(Math.max(0, TARGET - count))}
                </span>
            </div>
            <div className="relative h-[60vh] w-full max-w-xl rounded-4xl bg-gradient-to-b from-primary/10 to-accent/10">
                <button
                    onClick={tap}
                    aria-label="Star"
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 text-7xl transition-all duration-700 ease-out active:scale-125"
                >
                    ⭐
                </button>
                <div ref={sparkRef} />
            </div>
            {won && <RewardOverlay stars={3} gameRoute="tap-star" />}
        </GameShell>
    );
}
