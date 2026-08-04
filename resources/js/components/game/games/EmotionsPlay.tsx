import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { EmotionsGameShell } from '@/components/game/EmotionsGameShell';
import { emotionsShellLayout as layout } from '@/components/game/emotions/emotions-shell-layout';
import {
    gameChromeButtonImageClassName,
    gameChromeHintClassName,
} from '@/components/game/game-chrome';
import { GameFaceMedia } from '@/components/game/GameFaceMedia';
import type { GameFaceMediaType } from '@/components/game/GameFaceMedia';
import { HintHand } from '@/components/game/HintHand';
import { useGamePlay } from '@/components/game/game-play-context';
import type { LocalizedAudio } from '@/components/game/game-play-context';
import { RewardOverlay } from '@/components/game/RewardOverlay';
import { useGameCompletion } from '@/hooks/use-game-completion';
import { useGameHint } from '@/hooks/use-game-hint';
import { useGameVoice } from '@/hooks/use-game-voice';
import { playAudioUrl, playPop, playSuccess, playWrong, speak } from '@/lib/feedback';
import { clearLastFailedGame, markLastFailedGame } from '@/lib/game-session';
import { useGameStartTime } from '@/lib/game-timing';
import {
    createHintDemoController,
    rectCenter,
} from '@/lib/hint-demo';
import type { HintDemoPoint } from '@/lib/hint-demo';
import type { SkillId } from '@/lib/worlds';
import { dashboard } from '@/routes';

export interface EmotionsChoiceFace {
    key: string;
    label: string;
    assetUrl: string | null;
    mediaType: GameFaceMediaType;
}

export interface AuthoredEmotionsRound {
    instruction: string;
    choices: EmotionsChoiceFace[];
    correctKey: string;
    voice?: LocalizedAudio | null;
}

interface EmotionsPlayProps {
    gameId: string;
    skill: SkillId | string;
    /** Game-level fallback when a round has no instruction text. */
    instruction: string;
    rounds: AuthoredEmotionsRound[];
}

export function EmotionsPlay({
    gameId,
    skill,
    instruction,
    rounds,
}: EmotionsPlayProps) {
    const game = useGamePlay();
    const {
        demoPlaying,
        openHint,
        endDemo,
        closeHint,
        registerMiss,
        resetMissStreak,
        registerRetry,
        hintCount,
        retryCount,
    } = useGameHint(
        'Look at the face expression and tap the emotion you hear.',
    );
    const { voice, resolveClip } = useGameVoice();
    const [roundIndex, setRoundIndex] = useState(0);
    const [completedRounds, setCompletedRounds] = useState(0);
    const [locked, setLocked] = useState(false);
    const [paused, setPaused] = useState(false);
    const [wrongPick, setWrongPick] = useState<string | null>(null);
    const [correctPick, setCorrectPick] = useState<string | null>(null);
    const [demoPick, setDemoPick] = useState<string | null>(null);
    const [handPos, setHandPos] = useState<HintDemoPoint | null>(null);
    const [won, setWon] = useState(false);
    const choiceRefs = useRef(new Map<string, HTMLDivElement>());
    const startTime = useGameStartTime();
    const complete = useGameCompletion(
        gameId,
        skill,
        hintCount,
        retryCount,
        startTime,
    );

    const round = rounds[roundIndex];
    const roundInstruction =
        round?.instruction?.trim()
        || instruction
        || 'Tap the correct face';
    const roundVoiceUrl =
        resolveClip(round?.voice)
        || resolveClip(voice?.prompts[`round-${roundIndex}`])
        || resolveClip(voice?.prompts[round?.correctKey ?? ''])
        || null;

    useEffect(() => {
        if (!round) {
            return;
        }

        setWrongPick(null);
        setCorrectPick(null);

        if (roundVoiceUrl) {
            playAudioUrl(roundVoiceUrl);

            return;
        }

        const instructionUrl = resolveClip(voice?.instruction);

        if (instructionUrl) {
            playAudioUrl(instructionUrl);

            return;
        }

        speak(roundInstruction);
    }, [
        roundIndex,
        roundVoiceUrl,
        voice?.instruction,
        roundInstruction,
        round,
        resolveClip,
    ]);

    useEffect(() => {
        if (!demoPlaying || !round) {
            return;
        }

        const controller = createHintDemoController();
        let cancelled = false;
        const correctKey = round.correctKey;

        void (async () => {
            const node = choiceRefs.current.get(correctKey);
            const rect = node?.getBoundingClientRect();

            if (!rect) {
                endDemo();

                return;
            }

            const center = rectCenter(rect);
            setHandPos(center);
            setDemoPick(correctKey);
            await controller.wait(1000).finished;

            if (cancelled) {
                return;
            }

            setDemoPick(null);
            setHandPos(null);
            endDemo();
        })();

        return () => {
            cancelled = true;
            controller.cancelAll();
            setDemoPick(null);
            setHandPos(null);
        };
    }, [demoPlaying, round, endDemo]);

    const handlePick = useCallback(
        (key: string) => {
            if (!round || locked || paused || wrongPick || demoPlaying) {
                return;
            }

            playPop();

            if (key === round.correctKey) {
                resetMissStreak();
                setLocked(true);
                setCorrectPick(key);
                playSuccess();

                const nextCompleted = completedRounds + 1;
                setCompletedRounds(nextCompleted);

                window.setTimeout(() => {
                    if (nextCompleted >= rounds.length) {
                        complete(100);
                        clearLastFailedGame();
                        setWon(true);

                        return;
                    }

                    setRoundIndex((index) => index + 1);
                    setLocked(false);
                    setCorrectPick(null);
                }, 450);

                return;
            }

            playWrong();
            setWrongPick(key);
            registerMiss();
            markLastFailedGame(game.routePath, game.name);
        },
        [
            round,
            locked,
            paused,
            wrongPick,
            demoPlaying,
            completedRounds,
            rounds.length,
            complete,
            resetMissStreak,
            registerMiss,
            game.routePath,
            game.name,
        ],
    );

    const handleRetry = useCallback(() => {
        registerRetry();
        setWrongPick(null);
        closeHint();
    }, [registerRetry, closeHint]);

    const handleExit = useCallback(() => {
        router.visit(dashboard.url());
    }, []);

    if (!round) {
        return null;
    }

    const columnCount = Math.min(4, Math.max(2, round.choices.length));

    return (
        <EmotionsGameShell
            totalRounds={rounds.length}
            currentRound={completedRounds}
            instruction={roundInstruction}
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
                className="grid w-full"
                style={{
                    maxWidth: layout.face.maxWidth,
                    gap: layout.face.gap,
                    gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
                }}
            >
                {round.choices.map((choice) => {
                    const isCorrect =
                        correctPick === choice.key || demoPick === choice.key;
                    const isWrong = wrongPick === choice.key;
                    const isDisabled =
                        locked ||
                        paused ||
                        wrongPick !== null ||
                        demoPlaying;

                    return (
                        <div
                            key={choice.key}
                            ref={(node) => {
                                if (node) {
                                    choiceRefs.current.set(choice.key, node);
                                } else {
                                    choiceRefs.current.delete(choice.key);
                                }
                            }}
                            role="button"
                            tabIndex={isDisabled ? -1 : 0}
                            onClick={() => {
                                if (isDisabled) {
                                    return;
                                }

                                handlePick(choice.key);
                            }}
                            onKeyDown={(event) => {
                                if (isDisabled) {
                                    return;
                                }

                                if (event.key === 'Enter' || event.key === ' ') {
                                    event.preventDefault();
                                    handlePick(choice.key);
                                }
                            }}
                            aria-label={choice.label}
                            aria-disabled={isDisabled}
                            className={`aspect-[4/3] w-full min-h-[9rem] overflow-hidden rounded-2xl border-2 p-0 transition-all duration-150 sm:min-h-[12rem] ${
                                isDisabled
                                    ? 'cursor-default'
                                    : 'cursor-pointer active:scale-[0.97]'
                            } ${isWrong ? 'animate-wiggle' : ''}`}
                            style={{
                                borderWidth: layout.face.ringWidth,
                                borderColor: isCorrect
                                    ? layout.face.correctBorder
                                    : isWrong
                                      ? layout.face.wrongBorder
                                      : layout.face.idleBorder,
                                backgroundColor: isCorrect
                                    ? layout.face.correctBackground
                                    : isWrong
                                      ? layout.face.wrongBackground
                                      : layout.face.idleBackground,
                                boxShadow: isCorrect
                                    ? '0 4px 0 #3F9100'
                                    : isWrong
                                      ? '0 4px 0 #EA2B2B'
                                      : 'none',
                            }}
                        >
                            {choice.assetUrl ? (
                                <GameFaceMedia
                                    src={choice.assetUrl}
                                    alt={choice.label}
                                    mediaType={choice.mediaType}
                                    paused={paused}
                                />
                            ) : (
                                <span className="flex size-full min-h-[inherit] items-center justify-center text-center text-base font-extrabold text-white sm:text-lg">
                                    {choice.label}
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>

            {handPos && <HintHand x={handPos.x} y={handPos.y} />}

            {wrongPick && (
                <div className="absolute inset-x-0 bottom-16 z-30 flex flex-col items-center gap-3 px-4 sm:bottom-20 sm:px-8">
                    <div className="flex w-full max-w-md items-center justify-center rounded-2xl bg-[#FFDFDF] py-3 sm:py-3.5">
                        <span className="text-lg font-extrabold text-[#FF4B4B] sm:text-xl">
                            Not quite — try again!
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={handleRetry}
                        className="w-full max-w-md cursor-pointer rounded-2xl border-2 border-[#FF4B4B] bg-[#FF4B4B] py-3.5 text-base font-extrabold tracking-wide text-white uppercase shadow-[0_4px_0_#EA2B2B] transition-all duration-150 hover:bg-[#F03B3B] active:translate-y-0.5 active:scale-[0.97] active:shadow-[0_2px_0_#EA2B2B] sm:py-4 sm:text-lg"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {won && <RewardOverlay stars={3} gameRoute={gameId} />}
        </EmotionsGameShell>
    );
}
