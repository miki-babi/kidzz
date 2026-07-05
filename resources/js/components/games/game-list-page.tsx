import type { ReactNode } from 'react';
import type { GameCardData } from '@/components/game-card';
import {
    DashboardEmptyState,
    GameListSection,
} from '@/components/games/game-list-section';
import { PremiumUnlockModal } from '@/components/games/premium-unlock-modal';
import { useGameList } from '@/hooks/use-game-list';

export interface GameListPageProps {
    games: GameCardData[];
    recommendedCategory: string;
    demoPrice: number;
    header?: ReactNode;
    showCategoryIcons?: boolean;
    unlockModalVariant?: 'marketing' | 'compact';
    wrapInMain?: boolean;
}

export function GameListPage({
    games,
    recommendedCategory,
    demoPrice,
    header,
    showCategoryIcons = false,
    unlockModalVariant = 'marketing',
    wrapInMain = false,
}: GameListPageProps) {
    const {
        activeCategory,
        setActiveCategory,
        selectedGame,
        setSelectedGame,
        lastFailedGame,
        categories,
        visibleGames,
    } = useGameList({ games, recommendedCategory });

    const content = (
        <div className="page-container flex flex-col gap-5 sm:gap-8">
            {header}
            <GameListSection
                categories={categories}
                activeCategory={activeCategory}
                recommendedCategory={recommendedCategory}
                visibleGames={visibleGames}
                lastFailedGame={lastFailedGame}
                onCategoryChange={setActiveCategory}
                onLockedClick={setSelectedGame}
                showCategoryIcons={showCategoryIcons}
                emptyState={
                    showCategoryIcons ? (
                        <DashboardEmptyState
                            recommendedCategory={recommendedCategory}
                            onResetCategory={() =>
                                setActiveCategory(recommendedCategory)
                            }
                        />
                    ) : undefined
                }
            />
        </div>
    );

    return (
        <>
            {wrapInMain ? (
                <main>
                    <section className="py-6 sm:py-10">{content}</section>
                </main>
            ) : (
                content
            )}

            {selectedGame && (
                <PremiumUnlockModal
                    game={selectedGame}
                    demoPrice={demoPrice}
                    onClose={() => setSelectedGame(null)}
                    variant={unlockModalVariant}
                />
            )}
        </>
    );
}
