import { Head } from '@inertiajs/react';
import type { GameCardData } from '@/components/game-card';
import { GameListPage } from '@/components/games/game-list-page';

interface GamesProps {
    games: GameCardData[];
    hasActiveAccount: boolean;
    freeGamesLimit: number;
    recommendedCategory: string;
    demoPrice: number;
}

export default function Games({
    games,
    recommendedCategory,
    demoPrice,
}: GamesProps) {
    return (
        <>
            <Head title="Games" />

            <GameListPage
                games={games}
                recommendedCategory={recommendedCategory}
                demoPrice={demoPrice}
                wrapInMain
                header={
                    <div>
                        <h2 className="text-xl font-extrabold tracking-tight text-duo-text sm:text-2xl dark:text-white">
                            Choose a category
                        </h2>
                        <p className="mt-1 text-xs font-semibold text-duo-textlight sm:text-sm">
                            The recommended category is highlighted first.
                        </p>
                    </div>
                }
            />
        </>
    );
}
