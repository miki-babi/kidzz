import { TraceLetters } from '@/components/game/games/TraceLetters';
import { useGamePlay } from '@/components/game/game-play-context';

export function DynamicTracingGame() {
    const game = useGamePlay();
    const tracing = game.tracing;

    if (!tracing || tracing.rounds.length === 0) {
        return (
            <div className="flex min-h-dvh items-center justify-center bg-background px-4 text-foreground">
                <div className="text-center">
                    <h1 className="text-2xl font-bold sm:text-4xl">
                        Tracing content unavailable
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                        Publish at least one tracing round before playing.
                    </p>
                </div>
            </div>
        );
    }

    const hint =
        Array.isArray(game.hints) && typeof game.hints[0] === 'string'
            ? game.hints[0]
            : 'Follow the green dots in order along each stroke.';

    return (
        <TraceLetters
            gameId={game.routePath}
            skill="digital-interaction"
            instruction="Trace the word"
            rounds={tracing.rounds}
            hitRadius={tracing.settings?.hitRadius ?? 12}
            hint={hint}
        />
    );
}
