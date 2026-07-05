import { usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import type { GameCardData } from '@/components/game-card';
import {
    getLastFailedGame,
    type LastFailedGame,
} from '@/lib/game-session';

interface UseGameListOptions {
    games: GameCardData[];
    recommendedCategory: string;
}

export function useGameList({ games, recommendedCategory }: UseGameListOptions) {
    const [activeCategory, setActiveCategory] = useState(recommendedCategory);
    const [selectedGame, setSelectedGame] = useState<GameCardData | null>(null);
    const [lastFailedGame, setLastFailedGame] = useState<LastFailedGame | null>(
        null,
    );

    const { flash } = usePage().props as {
        flash?: { status?: string };
    };

    const categories = useMemo(
        () => [...new Set(games.map((game) => game.category ?? 'Other'))],
        [games],
    );

    const visibleGames = useMemo(
        () =>
            games.filter(
                (game) => (game.category ?? 'Other') === activeCategory,
            ),
        [games, activeCategory],
    );

    useEffect(() => {
        setLastFailedGame(getLastFailedGame());
    }, []);

    return {
        activeCategory,
        setActiveCategory,
        selectedGame,
        setSelectedGame,
        lastFailedGame,
        categories,
        visibleGames,
        flash,
        recommendedCategory,
    };
}
