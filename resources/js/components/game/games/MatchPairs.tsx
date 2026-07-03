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
import type { SkillId } from '@/lib/worlds';

interface MatchItem {
    key: string;
    label: string;
    isColor?: boolean;
    color?: string;
}

interface MatchPairsProps {
    gameId: string;
    skill: SkillId;
    title: string;
    instruction: string;
    items: MatchItem[];
}

function shuffle<T>(arr: T[]): T[] {
    return [...arr].sort(() => Math.random() - 0.5);
}

export function MatchPairs({
    gameId,
    skill,
    instruction,
    items,
}: MatchPairsProps) {
    const game = useGamePlay();
    const {
        hintText,
        hintVisible,
        openHint,
        closeHint,
        registerMiss,
        resetMissStreak,
        hintCount,
        retryCount,
    } = useGameHint('Find the matching pair on the bottom row.');
    const [bottom] = useState(() => shuffle(items));
    const [selected, setSelected] = useState<string | null>(null);
    const [matched, setMatched] = useState<string[]>([]);
    const [checkResult] = useState<CheckResult>('idle');
    const [wrong, setWrong] = useState<string | null>(null);
    const [won, setWon] = useState(false);
    const startTime = useGameStartTime();
    const demoItem = items[0];

    useEffect(() => {
        speak(instruction);
    }, [instruction]);

    function renderFace(it: MatchItem, big = false) {
        if (it.isColor) {
            return (
                <span
                    className={`block rounded-full ${big ? 'size-16' : 'size-12'}`}
                    style={{ backgroundColor: it.color }}
                />
            );
        }

        return (
            <span className={big ? 'text-4xl' : 'text-3xl'}>{it.label}</span>
        );
    }

    const tapTop = useCallback(
        (key: string) => {
            const isDone = matched.includes(key);

            if (isDone || checkResult !== 'idle') {
                return;
            }

            playPop();
            setSelected(key);
        },
        [matched, checkResult],
    );

    const tapBottom = useCallback(
        (it: MatchItem) => {
            if (matched.includes(it.key) || won || checkResult !== 'idle') {
                return;
            }

            if (selected === it.key) {
                playSuccess();
                resetMissStreak();
                const next = [...matched, it.key];
                setMatched(next);
                setSelected(null);

                if (next.length >= items.length) {
                    const duration = elapsedGameSeconds(startTime.current);
                    completeGame(gameId, skill, 100);
                    router.post(`/games/${gameId}/result`, {
                        score: 100,
                        duration,
                        hint_count: hintCount,
                        retry_count: retryCount,
                    });
                    clearLastFailedGame();
                    setTimeout(() => setWon(true), 500);
                }
            } else {
                playWrong();
                registerMiss();
                setWrong(it.key);
                markLastFailedGame(game.routePath, game.name);
                setTimeout(() => setWrong(null), 400);
            }
        },
        [
            selected,
            matched,
            items.length,
            gameId,
            skill,
            won,
            checkResult,
            startTime,
            game.routePath,
            game.name,
            registerMiss,
            resetMissStreak,
            hintCount,
            retryCount,
        ],
    );

    return (
        <GameShell
            instruction={instruction}
            mascot="🦉"
            totalRounds={items.length}
            currentRound={matched.length}
            checkEnabled={true}
            onCheck={() => {}}
            checkResult={checkResult}
            onNext={() => {}}
            hintText={hintText}
            hintContent={
                demoItem ? (
                    <div className="relative mx-auto w-full max-w-xs">
                        <p className="mb-2 text-xs font-bold text-[#777777]">
                            Demo: tap top, then matching bottom
                        </p>
                        <div className="space-y-2">
                            <div className="flex justify-center">
                                <div className="flex size-16 items-center justify-center rounded-xl border-2 border-[#1CB0F6] bg-[#DDF4FF]">
                                    {renderFace(demoItem)}
                                </div>
                            </div>
                            <div className="text-center text-xs font-black text-[#B8B8B8]">
                                ↓
                            </div>
                            <div className="flex justify-center">
                                <div className="flex size-16 items-center justify-center rounded-xl border-2 border-[#1CB0F6] bg-[#DDF4FF]">
                                    {renderFace(demoItem)}
                                </div>
                            </div>
                        </div>

                        <span className="hint-hand-demo hint-hand-swipe-down top-8 left-1/2">
                            👆
                        </span>
                    </div>
                ) : null
            }
            hintVisible={hintVisible}
            onHintOpen={openHint}
            onHintClose={closeHint}
        >
            <div className="flex w-full max-w-xl flex-col gap-4 sm:gap-6">
                {/* Top row - items to match */}
                <div className="flex flex-wrap justify-center gap-3">
                    {items.map((it) => {
                        const isDone = matched.includes(it.key);
                        const isSelected = selected === it.key;

                        return (
                            <button
                                key={it.key}
                                onClick={() => tapTop(it.key)}
                                className={`flex size-24 items-center justify-center rounded-2xl border-2 transition-all duration-150 active:scale-[0.95] ${
                                    isDone
                                        ? 'border-[#58CC02] bg-[#D7FFB8] opacity-40 shadow-[0_4px_0_#3F9100]'
                                        : isSelected
                                          ? 'border-[#1CB0F6] bg-[#DDF4FF] shadow-[0_4px_0_#0E7DB3]'
                                          : 'border-[#E5E5E5] bg-white shadow-[0_4px_0_#D0D0D0] hover:-translate-y-0.5 hover:shadow-[0_6px_0_#D0D0D0]'
                                }`}
                            >
                                {renderFace(it, true)}
                            </button>
                        );
                    })}
                </div>

                {/* Divider */}
                <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-[#E5E5E5]" />
                    <span className="text-base font-bold text-[#777777]">
                        Match below
                    </span>
                    <div className="h-px flex-1 bg-[#E5E5E5]" />
                </div>

                {/* Bottom row - shuffled choices */}
                <div className="flex flex-wrap justify-center gap-3">
                    {bottom.map((it) => {
                        const isDone = matched.includes(it.key);

                        return (
                            <button
                                key={it.key}
                                onClick={() => tapBottom(it)}
                                className={`flex size-24 items-center justify-center rounded-2xl border-2 transition-all duration-150 active:scale-[0.95] ${
                                    isDone
                                        ? 'border-[#58CC02] bg-[#D7FFB8] shadow-[0_4px_0_#3F9100]'
                                        : 'border-[#E5E5E5] bg-white shadow-[0_4px_0_#D0D0D0] hover:-translate-y-0.5 hover:shadow-[0_6px_0_#D0D0D0]'
                                } ${wrong === it.key ? 'animate-wiggle' : ''}`}
                            >
                                {renderFace(it)}
                            </button>
                        );
                    })}
                </div>
            </div>

            {won && <RewardOverlay stars={3} gameRoute={gameId} />}
        </GameShell>
    );
}
