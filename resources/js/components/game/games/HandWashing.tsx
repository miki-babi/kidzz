import { useState, useEffect } from 'react';
import { GameShell } from '@/components/game/GameShell';
import type { CheckResult } from '@/components/game/GameShell';
import { RewardOverlay } from '@/components/game/RewardOverlay';
import { useGameCompletion } from '@/hooks/use-game-completion';
import { useGameHint } from '@/hooks/use-game-hint';
import { useGameVoice } from '@/hooks/use-game-voice';
import { playPop, playSuccess } from '@/lib/feedback';
import { useGameStartTime } from '@/lib/game-timing';

interface Scene {
    key: string;
    voice: string;
    action: string; // emoji button
    visual: string;
}

const SCENES: Scene[] = [
    { key: 'water', voice: 'Turn on the water', action: '🚰', visual: '🚰' },
    { key: 'soap', voice: 'Use the soap', action: '🧼', visual: '🫧' },
    { key: 'rub', voice: 'Rub your hands together', action: '👐', visual: '🤲' },
    { key: 'rinse', voice: 'Rinse your hands', action: '💧', visual: '💦' },
    { key: 'dry', voice: 'Dry your hands', action: '🧻', visual: '✨' },
];
const DEFAULT_HINT =
    'Follow each step in order: water, soap, rub, rinse, then dry.';

export function HandWashing() {
    const { hintText, hintVisible, openHint, closeHint, hintCount, retryCount } =
        useGameHint(DEFAULT_HINT);
    const { promptOrInstruction } = useGameVoice();
    const [step, setStep] = useState(0);
    const [checkResult] = useState<CheckResult>('idle');
    const [won, setWon] = useState(false);
    const startTime = useGameStartTime();
    const complete = useGameCompletion(
        'handwashing',
        'hygiene',
        hintCount,
        retryCount,
        startTime,
    );
    const scene = SCENES[step];

    useEffect(() => {
        if (scene) {
            promptOrInstruction(scene.key, scene.voice);
        }
    }, [step, scene, promptOrInstruction]);

    function tap() {
        playSuccess();

        if (step + 1 >= SCENES.length) {
            complete(100);
            setTimeout(() => setWon(true), 500);
        } else {
            setTimeout(() => setStep(step + 1), 400);
        }
    }

    return (
        <GameShell
            instruction={scene?.voice}
            mascot="🦉"
            totalRounds={SCENES.length}
            currentRound={step}
            checkEnabled={true}
            onCheck={() => {}}
            checkResult={checkResult}
            onNext={() => {}}
            hintText={hintText}
            hintContent={
                <div className="relative mx-auto w-full max-w-xs">
                    <p className="mb-2 text-xs font-bold text-[#777777]">
                        Demo: tap each step in order
                    </p>
                    <div className="space-y-1.5">
                        {SCENES.map((item, index) => (
                            <div
                                key={item.voice}
                                className="relative flex items-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-2 py-1.5 pr-8"
                            >
                                <span className="flex size-6 items-center justify-center rounded-full bg-[#1CB0F6] text-xs font-bold text-white">
                                    {index + 1}
                                </span>
                                <span className="text-lg">{item.action}</span>
                                <span className="text-xs font-bold text-[#3C3C3C]">
                                    {item.voice}
                                </span>
                                <span
                                    className="hint-hand-demo hint-hand-step top-1/2 right-1"
                                    style={{
                                        animationDelay: `${index * 1.1}s`,
                                        animationDuration: `${SCENES.length * 1.1}s`,
                                    }}
                                >
                                    👆
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            }
            hintVisible={hintVisible}
            onHintOpen={openHint}
            onHintClose={closeHint}
        >
            <div className="flex w-full max-w-md flex-col items-center gap-10">
                {/* progress dots */}
                <div className="flex gap-2">
                    {SCENES.map((_, i) => (
                        <span
                            key={i}
                            className={`size-4 rounded-full bg-[#E8EDF2] shadow-[-2px_-2px_4px_rgba(255,255,255,0.9),2px_2px_4px_rgba(0,0,0,0.06)] ${i <= step ? 'bg-green-500 shadow-[inset_-2px_-2px_4px_rgba(255,255,255,0.3),inset_2px_2px_4px_rgba(0,0,0,0.15)]' : ''}`}
                        />
                    ))}
                </div>

                <div className="flex h-56 w-full items-center justify-center rounded-4xl bg-[#E8EDF2] text-[7rem] shadow-[inset_-4px_-4px_8px_rgba(255,255,255,0.9),inset_4px_4px_8px_rgba(0,0,0,0.06)]">
                    <span key={step} className="animate-pop">
                        {scene.visual}
                    </span>
                </div>

                <button
                    onClick={() => {
                        playPop();
                        tap();
                    }}
                    className="flex size-32 items-center justify-center rounded-full bg-[#D2232A] text-7xl shadow-[-6px_-6px_12px_rgba(255,255,255,0.9),6px_6px_12px_rgba(0,0,0,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[-8px_-8px_16px_rgba(255,255,255,0.9),8px_8px_16px_rgba(0,0,0,0.1)] active:translate-y-0.5 active:scale-[0.93] active:shadow-[inset_-4px_-4px_8px_rgba(255,255,255,0.3),inset_4px_4px_8px_rgba(0,0,0,0.15)]"
                    aria-label={scene.voice}
                >
                    {scene.action}
                </button>
            </div>
            {won && <RewardOverlay stars={3} gameRoute="handwashing" />}
        </GameShell>
    );
}
