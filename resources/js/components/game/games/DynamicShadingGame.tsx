import { router } from '@inertiajs/react';
import { useCallback } from 'react';
import { useGamePlay } from '@/components/game/game-play-context';
import { ShadingGameLazy } from '@/components/game/shading/ShadingGameLazy';
import { useShadingAttempt } from '@/components/game/shading/use-shading-attempt';
import type {
    ShadingCheckEvent,
    ShadingCompletion,
} from '@/components/game/shading/use-shading-runtime';
import { clearLastFailedGame } from '@/lib/game-session';
import { dashboard } from '@/routes';

export function DynamicShadingGame() {
    const game = useGamePlay();
    const attempt = useShadingAttempt(game.routePath);
    const handleCheck = useCallback(
        async (event: ShadingCheckEvent): Promise<void> => {
            await attempt.recordCheck(event);
        },
        [attempt],
    );
    const handleComplete = useCallback(
        (completion: ShadingCompletion): void => {
            if (completion.summary.passed) {
                clearLastFailedGame();
            }
        },
        [],
    );
    const handleExit = useCallback(async (): Promise<void> => {
        try {
            await attempt.abandon();
        } finally {
            router.visit(dashboard.url());
        }
    }, [attempt]);

    if (!game.shading) {
        return (
            <div className="flex min-h-dvh items-center justify-center bg-[#5BA8E0] px-4 text-white">
                <div className="max-w-lg text-center">
                    <h1 className="text-2xl font-extrabold sm:text-3xl">
                        Shading game not configured
                    </h1>
                    <p className="mt-2 text-sm font-semibold text-white/80 sm:text-base">
                        Publish a complete shading build before playing this
                        game.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <ShadingGameLazy
            definition={game.shading}
            gameRoutePath={game.routePath}
            onCheck={handleCheck}
            onComplete={handleComplete}
            onExit={() => void handleExit()}
        />
    );
}
