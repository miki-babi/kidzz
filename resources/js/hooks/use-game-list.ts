import { usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import type { GameCardData } from '@/components/game-card';
import type { LastFailedGame } from '@/lib/game-session';
import { getLastFailedGame } from '@/lib/game-session';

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
    const [prevUrl, setPrevUrl] = useState(page.url);
    const [selectedGame, setSelectedGame] = useState<GameCardData | null>(null);
    const [lastFailedGame] = useState<LastFailedGame | null>(() =>
        getLastFailedGame(),
    );

    if (page.url !== prevUrl) {
        setPrevUrl(page.url);
        const fromUrl = categoryFromUrl(page.url);

        if (fromUrl) {
            setActiveCategory(fromUrl);
        }
    }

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
