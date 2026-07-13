import { useState, useEffect, useCallback } from 'react';
import { useGamePlay } from '@/components/game/game-play-context';
import { GameShell } from '@/components/game/GameShell';
import type { CheckResult } from '@/components/game/GameShell';
import { RewardOverlay } from '@/components/game/RewardOverlay';
import { useGameCompletion } from '@/hooks/use-game-completion';
import { useGameHint } from '@/hooks/use-game-hint';
import { useGameVoice } from '@/hooks/use-game-voice';
import { playPop, playSuccess, playWrong } from '@/lib/feedback';
import { clearLastFailedGame, markLastFailedGame } from '@/lib/game-session';
import { useGameStartTime } from '@/lib/game-timing';

interface Round {
    weather: string;
    label: string;
    voiceKey: string;
    answer: string;
    choices: { key: string; emoji: string }[];
}

const ROUNDS: Round[] = [
    {
        weather: '☀️',
        label: 'It is sunny and hot',
        voiceKey: 'sunny',
        answer: 'tshirt',
        choices: [
            { key: 'tshirt', emoji: '👕' },
            { key: 'jacket', emoji: '🧥' },
            { key: 'scarf', emoji: '🧣' },
        ],
    },
    {
        weather: '❄️',
        label: 'It is cold and snowy',
        voiceKey: 'cold',
        answer: 'jacket',
        choices: [
            { key: 'tshirt', emoji: '👕' },
            { key: 'jacket', emoji: '🧥' },
            { key: 'shorts', emoji: '🩳' },
        ],
    },
];

const DEFAULT_HINT = 'Pick clothes that match the weather shown above.';

export function Dressing() {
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
    const { promptOrInstruction } = useGameVoice();
    const [round, setRound] = useState(0);
    const [selected, setSelected] = useState<string | null>(null);
    const [checkResult, setCheckResult] = useState<CheckResult>('idle');
    const [shake, setShake] = useState<string | null>(null);
    const [won, setWon] = useState(false);
    const startTime = useGameStartTime();
    const complete = useGameCompletion(
        'dressing',
        'dressing',
        hintCount,
        retryCount,
        startTime,
    );
    const r = ROUNDS[round];
    const answerIndex = r.choices.findIndex((choice) => choice.key === r.answer);

    useEffect(() => {
        promptOrInstruction(r.voiceKey, `${r.label}. What should we wear?`);
    }, [r.label, r.voiceKey, promptOrInstruction]);

    const pick = useCallback((key: string) => {
        playPop();
        setSelected(key);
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
            complete(100);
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
            instruction={r.label}
            mascot="🦉"
            totalRounds={ROUNDS.length}
            currentRound={round + (checkResult === 'correct' ? 1 : 0)}
            checkEnabled={selected !== null}
            onCheck={handleCheck}
            checkResult={checkResult}
            correctAnswer={
                r.choices.find((c) => c.key === r.answer)?.emoji ?? ''
            }
            onNext={handleNext}
            onRetry={handleRetry}
            onRetryTrack={registerRetry}
            hintText={hintText}
            hintContent={
                <div className="relative mx-auto w-full max-w-xs">
                    <p className="mb-2 text-xs font-bold text-[#777777]">
                        Demo: match weather to clothing
                    </p>
                    <div className="mb-2 text-center text-4xl">{r.weather}</div>
                    <div className="grid grid-cols-3 gap-2">
                        {r.choices.map((choice) => (
                            <div
                                key={choice.key}
                                className={`flex aspect-square items-center justify-center rounded-xl border-2 text-3xl ${
                                    choice.key === r.answer
                                        ? 'border-[#1CB0F6] bg-[#DDF4FF]'
                                        : 'border-[#E5E5E5] bg-white'
                                }`}
                            >
                                {choice.emoji}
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
            <div className="flex w-full max-w-xl flex-col items-center gap-6 sm:gap-8">
                {/* Weather display */}
                <div className="flex flex-col items-center gap-2">
                    <span className="text-[6rem] leading-none">
                        {r.weather}
                    </span>
                </div>

                {/* Choice cards */}
                <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
                    {r.choices.map((c) => {
                        const isSelected = selected === c.key;

                        return (
                            <button
                                key={c.key}
                                onClick={() => pick(c.key)}
                                className={`flex size-20 items-center justify-center rounded-2xl border-2 text-5xl transition-all duration-150 active:scale-[0.95] sm:size-28 sm:text-6xl ${
                                    isSelected
                                        ? 'border-[#1CB0F6] bg-[#DDF4FF] shadow-[0_4px_0_#0E7DB3]'
                                        : 'border-[#E5E5E5] bg-white shadow-[0_4px_0_#D0D0D0] hover:-translate-y-0.5 hover:shadow-[0_6px_0_#D0D0D0]'
                                } ${shake === c.key ? 'animate-wiggle' : ''}`}
                            >
                                {c.emoji}
                            </button>
                        );
                    })}
                </div>
            </div>

            {won && <RewardOverlay stars={3} gameRoute="dressing" />}
        </GameShell>
    );
}
