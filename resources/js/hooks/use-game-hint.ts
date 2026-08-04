import { useCallback, useRef, useState } from 'react';
import { useGamePlay } from '@/components/game/game-play-context';
import { persistHintUsed, resolveHintText } from '@/lib/game-hints';

const MISSES_BEFORE_HINT = 3;

/**
 * Shared hint lifecycle for shell games.
 * `openHint` starts a live show-then-reset demo (`demoPlaying`);
 * shells call `endDemo` when the animation finishes.
 */
export function useGameHint(fallbackHint: string = '') {
    const game = useGamePlay();
    const [demoPlaying, setDemoPlaying] = useState(false);
    const [hintCount, setHintCount] = useState(0);
    const [retryCount, setRetryCount] = useState(0);
    const missStreakRef = useRef(0);
    const demoPlayingRef = useRef(false);
    const hintText = resolveHintText(game.hints, fallbackHint);

    const openHint = useCallback(() => {
        if (demoPlayingRef.current) {
            return;
        }

        demoPlayingRef.current = true;
        setDemoPlaying(true);
        setHintCount((count) => count + 1);
        void persistHintUsed(game.routePath);
    }, [game.routePath]);

    const endDemo = useCallback(() => {
        demoPlayingRef.current = false;
        setDemoPlaying(false);
    }, []);

    /** @deprecated Prefer endDemo — kept for retry flows that previously closed text panels. */
    const closeHint = endDemo;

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
        /** True while a live hint demo is animating on the playfield. */
        demoPlaying,
        /** @deprecated Use demoPlaying — text panels are no longer shown. */
        hintVisible: demoPlaying,
        openHint,
        endDemo,
        closeHint,
        registerMiss,
        resetMissStreak,
        registerRetry,
        hintCount,
        retryCount,
        hintUsed: game.hint_used,
    };
}
