import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    gameChromeButtonImageClassName,
    gameChromeHintClassName,
} from '@/components/game/game-chrome';
import { HintHand } from '@/components/game/HintHand';
import { useGamePlay } from '@/components/game/game-play-context';
import { MatchingGameShell } from '@/components/game/MatchingGameShell';
import { RewardOverlay } from '@/components/game/RewardOverlay';
import { useGameCompletion } from '@/hooks/use-game-completion';
import { useGameHint } from '@/hooks/use-game-hint';
import { useGameVoice } from '@/hooks/use-game-voice';
import { playPop, playSuccess, playWrong } from '@/lib/feedback';
import { clearLastFailedGame, markLastFailedGame } from '@/lib/game-session';
import { useGameStartTime } from '@/lib/game-timing';
import {
    createHintDemoController,
    rectCenter,
} from '@/lib/hint-demo';
import type { HintDemoPoint } from '@/lib/hint-demo';
import { dashboard } from '@/routes';

const CHOICES = [
    { key: 'water', emoji: '💧', correct: true },
    { key: 'candy', emoji: '🍫', correct: false },
    { key: 'ball', emoji: '⚽', correct: false },
];
const DEFAULT_HINT = 'A thirsty plant needs water.';
const TOTAL_ROUNDS = 1;
const CORRECT_KEY = 'water';

export function CauseEffect() {
    const game = useGamePlay();
    const {
        demoPlaying,
        openHint,
        endDemo,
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
    const [demoHighlight, setDemoHighlight] = useState(false);
    const [handPos, setHandPos] = useState<HintDemoPoint | null>(null);
    const choiceRefs = useRef(new Map<string, HTMLButtonElement>());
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

    useEffect(() => {
        if (!demoPlaying) {
            return;
        }

        const controller = createHintDemoController();
        let cancelled = false;

        void (async () => {
            const node = choiceRefs.current.get(CORRECT_KEY);
            const rect = node?.getBoundingClientRect();

            if (!rect) {
                endDemo();

                return;
            }

            const center = rectCenter(rect);
            setHandPos(center);
            setDemoHighlight(true);
            await controller.wait(900).finished;

            if (cancelled) {
                return;
            }

            setDemoHighlight(false);
            setHandPos(null);
            endDemo();
        })();

        return () => {
            cancelled = true;
            controller.cancelAll();
            setDemoHighlight(false);
            setHandPos(null);
        };
    }, [demoPlaying, endDemo]);

    const handleExit = useCallback(() => {
        router.visit(dashboard.url());
    }, []);

    function pick(choice: (typeof CHOICES)[number]): void {
        if (locked || paused || won || demoPlaying) {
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
                    {CHOICES.map((choice) => {
                        const isDemoTarget =
                            demoHighlight && choice.key === CORRECT_KEY;

                        return (
                            <button
                                key={choice.key}
                                ref={(node) => {
                                    if (node) {
                                        choiceRefs.current.set(choice.key, node);
                                    } else {
                                        choiceRefs.current.delete(choice.key);
                                    }
                                }}
                                type="button"
                                disabled={
                                    locked || paused || won || demoPlaying
                                }
                                onClick={() => {
                                    playPop();
                                    pick(choice);
                                }}
                                aria-label={choice.key}
                                className={`flex size-24 items-center justify-center rounded-3xl bg-white text-5xl shadow-[0_6px_0_rgba(0,0,0,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_0_rgba(0,0,0,0.12)] active:translate-y-0.5 active:scale-[0.97] active:shadow-[0_3px_0_rgba(0,0,0,0.12)] disabled:pointer-events-none disabled:opacity-70 sm:size-28 sm:text-6xl ${
                                    shake === choice.key ? 'animate-wiggle' : ''
                                } ${isDemoTarget ? 'ring-4 ring-[#58CC02] ring-offset-2' : ''}`}
                            >
                                {choice.emoji}
                            </button>
                        );
                    })}
                </div>
            </div>

            {handPos && <HintHand x={handPos.x} y={handPos.y} />}

            {won && <RewardOverlay stars={3} gameRoute={game.routePath} />}
        </MatchingGameShell>
    );
}
