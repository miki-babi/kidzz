import { router } from '@inertiajs/react';
import { completeGame } from '@/lib/store';
import type { SkillId } from '@/lib/worlds';
import { store as storeGameResult } from '@/routes/games/result';
import type { ShadingGameResultSummary } from '@/types/shading';

export interface GameResultPayload {
    score: number;
    duration: number;
    hintCount: number;
    retryCount: number;
    shading?: ShadingGameResultSummary;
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
    if (!payload.shading || payload.shading.passed) {
        completeGame(gameRoutePath, skill as SkillId, payload.score);
    }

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
            ...(payload.shading
                ? {
                      passed: payload.shading.passed,
                      stars: payload.shading.stars,
                      overall_coverage: payload.shading.overallCoverage,
                      overall_color_accuracy:
                          payload.shading.overallColorAccuracy,
                      out_of_bounds_percentage:
                          payload.shading.outOfBoundsPercentage,
                      regions: payload.shading.regions.map((region) => ({
                          region_key: region.regionKey,
                          coverage: region.coverage,
                          color_accuracy: region.colorAccuracy,
                          passed: region.passed,
                      })),
                  }
                : {}),
        },
        {
            preserveScroll: true,
            onSuccess: (page) => {
                const flash = (
                    page.props as {
                        flash?: { next_game_route?: string | null };
                    }
                ).flash as { next_game_route?: string | null } | undefined;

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
