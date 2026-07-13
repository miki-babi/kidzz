import { useGamePlay } from '@/components/game/game-play-context';
import type { MatchingPlayFace } from '@/components/game/game-play-context';
import { MatchPairs } from '@/components/game/games/MatchPairs';
import type {
    AuthoredMatchRound,
    MatchFace,
} from '@/components/game/games/MatchPairs';

function toMatchFace(face: MatchingPlayFace): MatchFace {
    return {
        label: face.label,
        isColor: face.type === 'color',
        color: face.color ?? undefined,
        assetUrl: face.asset_url,
    };
}

export function DynamicMatchingGame() {
    const game = useGamePlay();
    const matching = game.matching;

    if (!matching || matching.rounds.length === 0) {
        return (
            <div className="flex min-h-dvh items-center justify-center bg-[#5BA8E0] px-4 text-white">
                <div className="text-center">
                    <h1 className="text-2xl font-extrabold sm:text-3xl">
                        Matching game not configured
                    </h1>
                    <p className="mt-2 text-sm font-semibold text-white/80 sm:text-base">
                        Add at least one round in the admin Matching tab.
                    </p>
                </div>
            </div>
        );
    }

    const rounds: AuthoredMatchRound[] = matching.rounds.map((round) => ({
        center: toMatchFace(round.center),
        choices: round.choices.map((choice) => ({
            key: choice.key,
            ...toMatchFace(choice),
        })),
        correctKey: round.correct_key,
        voice: round.voice ?? null,
    }));

    return (
        <MatchPairs
            gameId={game.routePath}
            skill={matching.skill || 'matching'}
            instruction={matching.instruction}
            rounds={rounds}
        />
    );
}
