import type { RefObject } from 'react';
import { useGameCompletionState } from '@/components/game/game-play-context';
import { submitGameResult } from '@/lib/game-result';
import { elapsedGameSeconds } from '@/lib/game-timing';
import type { ShadingGameResultSummary } from '@/types/shading';

export type GameCompletionDetails = {
    hintCount?: number;
    retryCount?: number;
    shading?: ShadingGameResultSummary;
};

export function useGameCompletion(
    gameRoutePath: string,
    skill: string,
    hintCount: number,
    retryCount: number,
    startTime: RefObject<number>,
) {
    const { setNextGameRoute, setQueueResolved } = useGameCompletionState();

    return (score: number, details: GameCompletionDetails = {}): void => {
        setQueueResolved(false);
        setNextGameRoute(null);

        submitGameResult(
            gameRoutePath,
            skill,
            {
                score,
                duration: elapsedGameSeconds(startTime.current),
                hintCount: details.hintCount ?? hintCount,
                retryCount: details.retryCount ?? retryCount,
                shading: details.shading,
            },
            {
                onNextQueuedGame: setNextGameRoute,
                onQueueResolved: () => setQueueResolved(true),
            },
        );
    };
}
