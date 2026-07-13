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
    initialCategory?: string | null;
    suppressLockedModal?: boolean;
}

export function GameListPage({
    games,
    recommendedCategory,
    demoPrice,
    header,
    showCategoryIcons = false,
    unlockModalVariant = 'marketing',
    wrapInMain = false,
    initialCategory = null,
    suppressLockedModal = false,
}: GameListPageProps) {
    const {
        activeCategory,
        setActiveCategory,
        selectedGame,
        setSelectedGame,
        lastFailedGame,
        categories,
        visibleGames,
    } = useGameList({ games, recommendedCategory, initialCategory });

    const content = (
        <div className="flex flex-col gap-4 sm:gap-5">
            {header}
            <GameListSection
                categories={categories}
                activeCategory={activeCategory}
                recommendedCategory={recommendedCategory}
                visibleGames={visibleGames}
                lastFailedGame={lastFailedGame}
                onCategoryChange={setActiveCategory}
                onLockedClick={
                    suppressLockedModal ? undefined : setSelectedGame
                }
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
                <div className="flex min-h-0 flex-1 flex-col px-4 py-2 sm:px-6 lg:px-8">
                    {content}
                </div>
            )}

            {selectedGame && !suppressLockedModal && (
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
