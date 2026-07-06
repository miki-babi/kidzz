import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { GameCardData } from '@/components/game-card';
import { AdventureHero } from '@/components/dashboard/adventure-hero';
import { QueuedGamesSection } from '@/components/dashboard/queued-games-section';
import { PremiumUnlockModal } from '@/components/games/premium-unlock-modal';

interface DashboardProps {
    childName: string | null;
    queuedGames: GameCardData[];
    games: GameCardData[];
    demoPrice: number;
}

export default function Dashboard({
    childName,
    queuedGames,
    games,
    demoPrice,
}: DashboardProps) {
    const [lockedGame, setLockedGame] = useState<GameCardData | null>(null);

    const nextGame = queuedGames[0] ?? null;

    const resolveFullGame = (game: GameCardData): GameCardData =>
        games.find((entry) => entry.id === game.id) ?? game;

    const handleHeroLockedClick = (): void => {
        if (nextGame) {
            setLockedGame(resolveFullGame(nextGame));
        }
    };

    const handleQueuedLockedClick = (game: GameCardData): void => {
        setLockedGame(resolveFullGame(game));
    };

    return (
        <>
            <Head title="Dashboard" />

            <div className="page-container flex flex-col gap-6 py-6 sm:gap-8 sm:py-10">
                <AdventureHero
                    childName={childName}
                    nextGame={nextGame}
                    onLockedClick={handleHeroLockedClick}
                />

                <QueuedGamesSection
                    queuedGames={queuedGames}
                    onLockedClick={handleQueuedLockedClick}
                />
            </div>

            {lockedGame && (
                <PremiumUnlockModal
                    game={lockedGame}
                    demoPrice={demoPrice}
                    onClose={() => setLockedGame(null)}
                    variant="compact"
                />
            )}
        </>
    );
}
