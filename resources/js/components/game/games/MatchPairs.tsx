import { router } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { GameFaceImage } from '@/components/game/GameFaceImage';
import { useGamePlay } from '@/components/game/game-play-context';
import { matchingShellLayout as layout } from '@/components/game/matching/matching-shell-layout';
import { MatchingRound } from '@/components/game/matching/MatchingRound';
import type { MatchingChoice } from '@/components/game/matching/MatchingRound';
import { MatchingGameShell } from '@/components/game/MatchingGameShell';
import { RewardOverlay } from '@/components/game/RewardOverlay';
import { useGameCompletion } from '@/hooks/use-game-completion';
import { useGameHint } from '@/hooks/use-game-hint';
import { useGameVoice } from '@/hooks/use-game-voice';
import { playAudioUrl, speak } from '@/lib/feedback';
import { clearLastFailedGame, markLastFailedGame } from '@/lib/game-session';
import { useGameStartTime } from '@/lib/game-timing';
import type { SkillId } from '@/lib/worlds';
import { dashboard } from '@/routes';

export interface MatchFace {
    label: string;
    isColor?: boolean;
    color?: string;
    assetUrl?: string | null;
}

export interface MatchChoiceFace extends MatchFace {
    key: string;
}

export interface AuthoredMatchRound {
    center: MatchFace;
    choices: MatchChoiceFace[];
    correctKey: string;
    voice?: { en: string | null; am: string | null } | null;
}

interface MatchPairsProps {
    gameId: string;
    skill: SkillId | string;
    instruction: string;
    rounds: AuthoredMatchRound[];
}

function renderFace(item: MatchFace, big = false) {
    if (item.isColor && item.color) {
        return (
            <span
                className="block rounded-full"
                style={{
                    width: big ? '80%' : '78%',
                    height: big ? '80%' : '78%',
                    backgroundColor: item.color,
                }}
            />
        );
    }

    if (item.assetUrl) {
        return (
            <GameFaceImage
                src={item.assetUrl}
                alt={item.label}
                fit="contain"
            />
        );
    }

    return (
        <span className={big ? 'text-5xl sm:text-6xl' : 'text-4xl sm:text-5xl'}>
            {item.label}
        </span>
    );
}

export function MatchPairs({
    gameId,
    skill,
    instruction,
    rounds,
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
    } = useGameHint(
        'Drag the piece from the middle onto the matching circle on the right.',
    );
    const { voice, resolveClip } = useGameVoice();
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
    const roundVoiceUrl =
        resolveClip(round?.voice)
        || resolveClip(voice?.prompts[`round-${roundIndex}`])
        || resolveClip(voice?.prompts[round?.correctKey ?? ''])
        || null;

    useEffect(() => {
        if (!round) {
            return;
        }

        // Round clip wins alone — never also play instruction audio.
        if (roundVoiceUrl) {
            playAudioUrl(roundVoiceUrl);

            return;
        }

        const instructionUrl = resolveClip(voice?.instruction);

        if (instructionUrl) {
            playAudioUrl(instructionUrl);

            return;
        }

        speak(instruction);
    }, [
        roundIndex,
        roundVoiceUrl,
        voice?.instruction,
        instruction,
        round,
        resolveClip,
    ]);

    const handleCorrect = useCallback(() => {
        if (!round || locked) {
            return;
        }

        resetMissStreak();
        setLocked(true);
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
        }, 450);
    }, [
        round,
        locked,
        completedRounds,
        rounds.length,
        complete,
        resetMissStreak,
    ]);

    const handleIncorrect = useCallback(() => {
        registerMiss();
        markLastFailedGame(game.routePath, game.name);
    }, [registerMiss, game.routePath, game.name]);

    const handleExit = useCallback(() => {
        router.visit(dashboard.url());
    }, []);

    if (!round) {
        return null;
    }

    const choices: MatchingChoice[] = round.choices.map((item) => ({
        id: item.key,
        shape: item.assetUrl ? 'natural' : 'circle',
        render: () => renderFace(item),
    }));

    return (
        <MatchingGameShell
            totalRounds={rounds.length}
            currentRound={completedRounds}
            paused={paused}
            onPause={() => setPaused(true)}
            onResume={() => setPaused(false)}
            onExit={handleExit}
            hint={
                hintVisible ? (
                    <div className="absolute top-20 right-4 left-4 z-30 mx-auto max-w-lg rounded-2xl border-2 border-[#FFC800] bg-[#FFF8D6] px-4 py-3 sm:top-24">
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

            <MatchingRound
                key={roundIndex}
                target={{
                    id: round.correctKey,
                    shape: round.center.assetUrl ? 'natural' : 'circle',
                    render: () => renderFace(round.center, true),
                }}
                choices={choices}
                correctId={round.correctKey}
                onCorrect={handleCorrect}
                onIncorrect={handleIncorrect}
                locked={locked || paused}
            />

            {won && <RewardOverlay stars={3} gameRoute={gameId} />}
        </MatchingGameShell>
    );
}
