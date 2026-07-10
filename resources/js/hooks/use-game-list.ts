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
    initialCategory?: string | null;
}

function categoryFromUrl(url: string): string | null {
    const query = url.includes('?') ? url.split('?')[1] : '';
    if (!query) {
        return null;
    }

    return new URLSearchParams(query).get('category');
}

export function useGameList({
    games,
    recommendedCategory,
    initialCategory = null,
}: UseGameListOptions) {
    const page = usePage();

    const [activeCategory, setActiveCategory] = useState(
        () =>
            initialCategory ??
            categoryFromUrl(page.url) ??
            recommendedCategory,
    );
    const [selectedGame, setSelectedGame] = useState<GameCardData | null>(null);
    const [lastFailedGame, setLastFailedGame] = useState<LastFailedGame | null>(
        null,
    );

    const { flash } = page.props as {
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
        const fromUrl = categoryFromUrl(page.url);

        if (fromUrl) {
            setActiveCategory(fromUrl);
        }
    }, [page.url]);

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
