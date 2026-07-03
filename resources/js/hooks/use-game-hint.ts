import { useCallback, useRef, useState } from 'react';
import { useGamePlay } from '@/components/game/game-play-context';
import { persistHintUsed, resolveHintText } from '@/lib/game-hints';

const MISSES_BEFORE_HINT = 3;

export function useGameHint(fallbackHint: string) {
    const game = useGamePlay();
    const [hintVisible, setHintVisible] = useState(false);
    const [hintCount, setHintCount] = useState(0);
    const [retryCount, setRetryCount] = useState(0);
    const missStreakRef = useRef(0);
    const hintText = resolveHintText(game.hints, fallbackHint);

    const openHint = useCallback(() => {
        setHintVisible(true);
        setHintCount((count) => count + 1);
        void persistHintUsed(game.routePath);
    }, [game.routePath]);

    const closeHint = useCallback(() => {
        setHintVisible(false);
    }, []);

    const registerMiss = useCallback(() => {
        missStreakRef.current += 1;

        if (missStreakRef.current === MISSES_BEFORE_HINT) {
            openHint();
        }
    }, [openHint]);

    const resetMissStreak = useCallback(() => {
        missStreakRef.current = 0;
    }, []);

    const registerRetry = useCallback(() => {
        setRetryCount((count) => count + 1);
    }, []);

    return {
        hintText,
        hintVisible,
        openHint,
        closeHint,
        registerMiss,
        resetMissStreak,
        registerRetry,
        hintCount,
        retryCount,
        hintUsed: game.hint_used,
    };
}
