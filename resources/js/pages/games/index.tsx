import { Head, usePage } from '@inertiajs/react';
import type { GameCardData } from '@/components/game-card';
import { GameListPage } from '@/components/games/game-list-page';

interface GamesProps {
    games: GameCardData[];
    hasActiveAccount: boolean;
    recommendedCategory: string;
    demoPrice: number;
}

function categoryFromUrl(url: string): string | null {
    const query = url.includes('?') ? url.split('?')[1] : '';
    if (!query) {
        return null;
    }

    return new URLSearchParams(query).get('category');
}

export default function Games({
    games,
    recommendedCategory,
    demoPrice,
}: GamesProps) {
    const { url } = usePage();
    const initialCategory = categoryFromUrl(url);

    return (
        <>
            <Head title="Games" />

            <GameListPage
                games={games}
                recommendedCategory={recommendedCategory}
                demoPrice={demoPrice}
                initialCategory={initialCategory}
                wrapInMain={false}
                header={
                    <div>
                        <h2 className="text-lg font-extrabold tracking-tight text-[#1a4a6b] sm:text-xl">
                            Choose a category
                        </h2>
                        <p className="mt-0.5 text-xs font-semibold text-[#1a4a6b]/70 sm:text-sm">
                            Pick a game to play next.
                        </p>
                    </div>
                }
            />
        </>
    );
}
