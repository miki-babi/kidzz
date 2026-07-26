import { useHttp } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    abandon as abandonAttempt,
    store as startAttempt,
    storeCheck,
} from '@/actions/App/Http/Controllers/Shading/ShadingAttemptController';
import { useGameCompletionState } from '@/components/game/game-play-context';
import type { ShadingCheckEvent } from '@/components/game/shading/use-shading-runtime';

type AttemptResponse = {
    attempt: {
        id: number;
        gameVersionId: number;
        status: 'in_progress' | 'completed' | 'abandoned';
        startedAt: string;
    };
};

type CheckResponse = {
    attempt: {
        id: number;
        status: 'in_progress' | 'completed' | 'abandoned';
        score: number | null;
        stars: number | null;
    };
    check: {
        id: number;
        sequence: number;
    };
    result: {
        passed: boolean;
    };
    nextGameRoute?: string | null;
};

type CheckForm = {
    idempotency_key: string;
    duration_ms: number;
    hint_count: number;
    undo_count: number;
    redo_count: number;
    check_sequence: number;
    passed: boolean;
    score: number;
    stars: number;
    overall_coverage: number;
    overall_color_accuracy: number;
    out_of_bounds_percentage: number;
    regions: Array<{
        region_key: string;
        coverage: number;
        color_accuracy: number;
        passed: boolean;
    }>;
};

function idempotencyKey(): string {
    return typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function useShadingAttempt(gameRoutePath: string, enabled = true) {
    const [attemptId, setAttemptId] = useState<number | null>(null);
    const startPromiseRef = useRef<Promise<number> | null>(null);
    const startedAtRef = useRef<number | null>(null);
    const startRequest = useHttp<Record<string, never>, AttemptResponse>({});
    const checkRequest = useHttp<CheckForm, CheckResponse>();
    const abandonRequest = useHttp<Record<string, never>, AttemptResponse>({});
    const { setNextGameRoute, setQueueResolved } = useGameCompletionState();

    const ensureAttempt = useCallback(async (): Promise<number> => {
        if (!enabled) {
            throw new Error('Preview games do not create attempts.');
        }

        if (attemptId !== null) {
            return attemptId;
        }

        if (startPromiseRef.current) {
            return startPromiseRef.current;
        }

        startRequest.transform(() => ({}));
        const promise = startRequest
            .post(startAttempt.url({ game: gameRoutePath }))
            .then((response) => {
                setAttemptId(response.attempt.id);
                startedAtRef.current = performance.now();

                return response.attempt.id;
            })
            .finally(() => {
                startPromiseRef.current = null;
            });
        startPromiseRef.current = promise;

        return promise;
    }, [attemptId, enabled, gameRoutePath, startRequest]);

    useEffect(() => {
        if (enabled) {
            void ensureAttempt().catch(() => {
                // The Check action retries starting the attempt and surfaces
                // the request error through the runtime feedback panel.
            });
        }
    }, [enabled, ensureAttempt]);

    const recordCheck = useCallback(
        async (event: ShadingCheckEvent): Promise<CheckResponse> => {
            const id = await ensureAttempt();
            const payload: CheckForm = {
                idempotency_key: idempotencyKey(),
                duration_ms: Math.max(
                    0,
                    Math.round(
                        performance.now() - (startedAtRef.current ?? performance.now()),
                    ),
                ),
                hint_count: event.hintCount,
                undo_count: event.undoCount,
                redo_count: event.redoCount,
                check_sequence: event.checkSequence,
                passed: event.summary.passed,
                score: Math.min(
                    100,
                    Math.max(0, Math.round(event.result.score)),
                ),
                stars: event.summary.stars,
                overall_coverage: event.summary.overallCoverage,
                overall_color_accuracy: event.summary.overallColorAccuracy,
                out_of_bounds_percentage: event.summary.outOfBoundsPercentage,
                regions: event.summary.regions.map((region) => ({
                    region_key: region.regionKey,
                    coverage: region.coverage,
                    color_accuracy: region.colorAccuracy,
                    passed: region.passed,
                })),
            };
            checkRequest.transform(() => payload);

            const response = await checkRequest.post(
                storeCheck.url({
                    game: gameRoutePath,
                    attempt: id,
                }),
            );

            if (event.summary.passed) {
                setNextGameRoute(response.nextGameRoute ?? null);
                setQueueResolved(true);
            }

            return response;
        },
        [
            checkRequest,
            ensureAttempt,
            gameRoutePath,
            setNextGameRoute,
            setQueueResolved,
        ],
    );

    const abandon = useCallback(async (): Promise<void> => {
        const id = attemptId;

        if (!enabled || id === null) {
            return;
        }

        abandonRequest.transform(() => ({}));
        await abandonRequest.patch(
            abandonAttempt.url({
                game: gameRoutePath,
                attempt: id,
            }),
        );
    }, [abandonRequest, attemptId, enabled, gameRoutePath]);

    return {
        attemptId,
        starting: startRequest.processing,
        savingCheck: checkRequest.processing,
        ensureAttempt,
        recordCheck,
        abandon,
    };
}
