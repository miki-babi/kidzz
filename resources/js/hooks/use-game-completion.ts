import type { RefObject } from 'react';
import { useGameCompletionState } from '@/components/game/game-play-context';
import { submitGameResult } from '@/lib/game-result';
import { elapsedGameSeconds } from '@/lib/game-timing';

export function useGameCompletion(
    gameRoutePath: string,
    skill: string,
    hintCount: number,
    retryCount: number,
    startTime: RefObject<number>,
) {
    const { setNextGameRoute, setQueueResolved } = useGameCompletionState();

    return (score: number) => {
        setQueueResolved(false);
        setNextGameRoute(null);

        submitGameResult(
            gameRoutePath,
            skill,
            {
                score,
                duration: elapsedGameSeconds(startTime.current),
                hintCount,
                retryCount,
            },
            {
                onNextQueuedGame: setNextGameRoute,
                onQueueResolved: () => setQueueResolved(true),
            },
        );
    };
}
