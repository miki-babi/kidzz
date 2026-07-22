import { Head, usePage } from '@inertiajs/react';
import type { GameCardData } from '@/components/game-card';
import { GameListPage } from '@/components/games/game-list-page';
import { PlayBlockedBanner } from '@/components/kid/play-blocked-banner';
import type { PlayAccess } from '@/types/play-access';

interface GamesProps {
    games: GameCardData[];
    hasActiveAccount: boolean;
    recommendedCategory: string;
    demoPrice: number;
    play_access?: PlayAccess | null;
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
    play_access = null,
}: GamesProps) {
    const { url } = usePage();
    const initialCategory = categoryFromUrl(url);
    const playAllowed = play_access?.allowed !== false;
    const visibleGames = playAllowed
        ? games
        : games.map((game) => ({ ...game, is_locked: true }));

    return (
        <>
            <Head title="Games" />

            {play_access && !play_access.allowed && (
                <PlayBlockedBanner playAccess={play_access} />
            )}

            <GameListPage
                games={visibleGames}
                recommendedCategory={recommendedCategory}
                demoPrice={demoPrice}
                initialCategory={initialCategory}
                wrapInMain={false}
                suppressLockedModal={!playAllowed}
                header={
                    <div>
                        <h2 className="text-lg font-extrabold tracking-tight text-[#1a4a6b] sm:text-xl">
                            Choose a category
                        </h2>
                        <p className="mt-0.5 text-xs font-semibold text-[#1a4a6b]/70 sm:text-sm">
                            {playAllowed
                                ? 'Pick a game to play next.'
                                : 'Play is paused by parental controls.'}
                        </p>
                    </div>
                }
            />
        </>
    );
}
