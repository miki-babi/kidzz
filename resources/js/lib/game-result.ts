import { router } from '@inertiajs/react';
import { store as storeGameResult } from '@/routes/games/result';
import { completeGame } from '@/lib/store';

export interface GameResultPayload {
    score: number;
    duration: number;
    hintCount: number;
    retryCount: number;
}

interface SubmitGameResultOptions {
    onNextQueuedGame?: (routePath: string | null) => void;
    onQueueResolved?: () => void;
}

export function submitGameResult(
    gameRoutePath: string,
    skill: string,
    payload: GameResultPayload,
    options: SubmitGameResultOptions = {},
): void {
    completeGame(gameRoutePath, skill, payload.score);

    let nextRouteResolved = false;
    const resolveNextRoute = (routePath: string | null): void => {
        if (nextRouteResolved) {
            return;
        }

        nextRouteResolved = true;
        options.onNextQueuedGame?.(routePath);
    };

    const stopListening = router.on('flash', (event) => {
        const flash = (event as CustomEvent).detail?.flash as
            | { next_game_route?: string | null }
            | undefined;

        if (flash?.next_game_route !== undefined) {
            resolveNextRoute(flash.next_game_route ?? null);
        }
    });

    router.post(
        storeGameResult.url(gameRoutePath),
        {
            score: payload.score,
            duration: payload.duration,
            hint_count: payload.hintCount,
            retry_count: payload.retryCount,
        },
        {
            preserveScroll: true,
            onSuccess: (page) => {
                const flash = (page.props as { flash?: { next_game_route?: string | null } })
                    .flash as
                    | { next_game_route?: string | null }
                    | undefined;

                if (flash?.next_game_route !== undefined) {
                    resolveNextRoute(flash.next_game_route ?? null);

                    return;
                }

                resolveNextRoute(null);
            },
            onFinish: () => {
                stopListening();
                options.onQueueResolved?.();
            },
        },
    );
}
