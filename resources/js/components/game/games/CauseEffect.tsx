import { router } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { useGamePlay } from '@/components/game/game-play-context';
import { matchingShellLayout as layout } from '@/components/game/matching/matching-shell-layout';
import { MatchingGameShell } from '@/components/game/MatchingGameShell';
import { RewardOverlay } from '@/components/game/RewardOverlay';
import { useGameCompletion } from '@/hooks/use-game-completion';
import { useGameHint } from '@/hooks/use-game-hint';
import { useGameVoice } from '@/hooks/use-game-voice';
import { playPop, playSuccess, playWrong } from '@/lib/feedback';
import { clearLastFailedGame, markLastFailedGame } from '@/lib/game-session';
import { useGameStartTime } from '@/lib/game-timing';
import { dashboard } from '@/routes';

const CHOICES = [
    { key: 'water', emoji: '💧', correct: true },
    { key: 'candy', emoji: '🍫', correct: false },
    { key: 'ball', emoji: '⚽', correct: false },
];
const DEFAULT_HINT = 'A thirsty plant needs water.';
const TOTAL_ROUNDS = 1;

export function CauseEffect() {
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
    } = useGameHint(DEFAULT_HINT);
    const { instruction } = useGameVoice();
    const [plant, setPlant] = useState('🥀');
    const [shake, setShake] = useState<string | null>(null);
    const [locked, setLocked] = useState(false);
    const [paused, setPaused] = useState(false);
    const [won, setWon] = useState(false);
    const [completedRounds, setCompletedRounds] = useState(0);
    const startTime = useGameStartTime();
    const complete = useGameCompletion(
        game.routePath,
        'cause-effect',
        hintCount,
        retryCount,
        startTime,
    );

    useEffect(() => {
        instruction('The plant is sad. What does it need?');
    }, [instruction]);

    const handleExit = useCallback(() => {
        router.visit(dashboard.url());
    }, []);

    function pick(choice: (typeof CHOICES)[number]): void {
        if (locked || paused || won) {
            return;
        }

        if (choice.correct) {
            playSuccess();
            resetMissStreak();
            setLocked(true);
            setPlant('🌱');
            setCompletedRounds(1);

            window.setTimeout(() => setPlant('🌻'), 500);
            complete(100);
            clearLastFailedGame();
            window.setTimeout(() => setWon(true), 1100);

            return;
        }

        playWrong();
        registerMiss();
        markLastFailedGame(game.routePath, game.name);
        setShake(choice.key);
        window.setTimeout(() => setShake(null), 400);
    }

    return (
        <MatchingGameShell
            totalRounds={TOTAL_ROUNDS}
            currentRound={completedRounds}
            paused={paused}
            onPause={() => setPaused(true)}
            onResume={() => setPaused(false)}
            onExit={handleExit}
            hint={
                hintVisible ? (
                    <div className="absolute top-20 right-4 left-4 z-30 mx-auto max-w-lg rounded-2xl border-2 border-[#FFC800] bg-[#FFF8D6] px-4 py-3 sm:top-24">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 space-y-3">
                                <p className="text-sm font-bold text-[#3C3C3C] sm:text-base">
                                    <span className="mr-1">💡</span>
                                    {hintText}
                                </p>
                                <div className="relative rounded-xl border-2 border-[#FFE082] bg-white/60 p-3">
                                    <p className="mb-2 text-xs font-bold text-[#777777]">
                                        Demo: water helps plants grow
                                    </p>
                                    <div className="flex items-center justify-center gap-2">
                                        <span className="text-4xl">🥀</span>
                                        <span className="text-xl font-black text-[#B8B8B8]">
                                            + 💧
                                        </span>
                                        <span className="text-4xl">🌻</span>
                                    </div>
                                    <span className="hint-hand-demo hint-hand-tap top-1/2 left-[52%]">
                                        👆
                                    </span>
                                </div>
                            </div>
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

            <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-8 px-4 pb-16 sm:px-8">
                <p className="text-center text-lg font-extrabold text-white drop-shadow-sm sm:text-2xl">
                    What does the plant need?
                </p>

                <div className="flex h-40 items-end justify-center sm:h-48">
                    <span
                        key={plant}
                        className="animate-pop text-[7rem] leading-none sm:text-[8rem]"
                    >
                        {plant}
                    </span>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
                    {CHOICES.map((choice) => (
                        <button
                            key={choice.key}
                            type="button"
                            disabled={locked || paused || won}
                            onClick={() => {
                                playPop();
                                pick(choice);
                            }}
                            aria-label={choice.key}
                            className={`flex size-24 items-center justify-center rounded-3xl bg-white text-5xl shadow-[0_6px_0_rgba(0,0,0,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_0_rgba(0,0,0,0.12)] active:translate-y-0.5 active:scale-[0.97] active:shadow-[0_3px_0_rgba(0,0,0,0.12)] disabled:pointer-events-none disabled:opacity-70 sm:size-28 sm:text-6xl ${
                                shake === choice.key ? 'animate-wiggle' : ''
                            }`}
                        >
                            {choice.emoji}
                        </button>
                    ))}
                </div>
            </div>

            {won && <RewardOverlay stars={3} gameRoute={game.routePath} />}
        </MatchingGameShell>
    );
}
