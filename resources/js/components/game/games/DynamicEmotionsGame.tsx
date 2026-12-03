import { useGamePlay } from '@/components/game/game-play-context';
import { EmotionsPlay } from '@/components/game/games/EmotionsPlay';
import type { AuthoredEmotionsRound } from '@/components/game/games/EmotionsPlay';

export function DynamicEmotionsGame() {
    const game = useGamePlay();
    const emotions = game.emotions;

    if (!emotions || emotions.rounds.length === 0) {
        return (
            <div className="flex min-h-dvh items-center justify-center bg-[#7C6BC4] px-4 text-white">
                <div className="text-center">
                    <h1 className="text-2xl font-extrabold sm:text-3xl">
                        Emotions game not configured
                    </h1>
                    <p className="mt-2 text-sm font-semibold text-white/80 sm:text-base">
                        Add at least one round in the admin Emotions tab.
                    </p>
                </div>
            </div>
        );
    }

    const rounds: AuthoredEmotionsRound[] = emotions.rounds.map((round) => ({
        instruction: round.instruction,
        choices: round.choices.map((choice) => ({
            key: choice.key,
            label: choice.label,
            assetUrl: choice.asset_url,
            mediaType: choice.media_type === 'video' ? 'video' : 'image',
        })),
        correctKey: round.correct_key,
        voice: round.voice ?? null,
    }));

    return (
        <EmotionsPlay
            gameId={game.routePath}
            skill={emotions.skill || 'communication'}
            instruction={emotions.instruction}
            rounds={rounds}
        />
    );
}
