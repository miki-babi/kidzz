import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import GameCard from '@/components/game-card';
import type { GameCardData } from '@/components/game-card';
import { TryAgainBanner } from '@/components/try-again-banner';
import type { LastFailedGame } from '@/lib/game-session';
import { show as gamesShow } from '@/routes/games';
import { CategoryTabs } from '@/components/games/category-tabs';

interface GameListSectionProps {
    categories: string[];
    activeCategory: string;
    recommendedCategory: string;
    visibleGames: GameCardData[];
    lastFailedGame: LastFailedGame | null;
    onCategoryChange: (category: string) => void;
    onLockedClick?: (game: GameCardData) => void;
    showCategoryIcons?: boolean;
    emptyState?: ReactNode;
}

export function GameListSection({
    categories,
    activeCategory,
    recommendedCategory,
    visibleGames,
    lastFailedGame,
    onCategoryChange,
    onLockedClick,
    showCategoryIcons = false,
    emptyState,
}: GameListSectionProps) {
    return (
        <>
            {lastFailedGame && <TryAgainBanner game={lastFailedGame} />}

            <CategoryTabs
                categories={categories}
                activeCategory={activeCategory}
                recommendedCategory={recommendedCategory}
                onCategoryChange={onCategoryChange}
                showIcons={showCategoryIcons}
            />

            {visibleGames.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
                    {visibleGames.map((game) => (
                        <GameCard
                            key={game.id}
                            game={game}
                            href={gamesShow.url(game.routePath)}
                            onLockedClick={
                                onLockedClick
                                    ? () => onLockedClick(game)
                                    : undefined
                            }
                        />
                    ))}
                </div>
            ) : (
                emptyState ?? (
                    <div className="card-duo p-10 text-center sm:p-16">
                        <div className="mb-4 text-5xl sm:text-6xl">🎮</div>
                        <p className="text-base font-bold text-duo-textlight sm:text-lg">
                            No games found in this category yet.
                        </p>
                    </div>
                )
            )}
        </>
    );
}

interface DashboardEmptyStateProps {
    recommendedCategory: string;
    onResetCategory: () => void;
}

export function DashboardEmptyState({
    recommendedCategory,
    onResetCategory,
}: DashboardEmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-duo-border py-16 text-center">
            <span className="text-5xl">🔍</span>
            <p className="text-lg font-bold text-duo-textlight">
                No games in this category yet.
            </p>
            <button
                type="button"
                onClick={onResetCategory}
                className="inline-flex items-center gap-1.5 rounded-xl bg-duo-red px-5 py-2.5 text-sm font-black tracking-wider text-white uppercase shadow-[0_3px_0_var(--color-duo-redshadow)] transition-all active:translate-y-0.5"
            >
                <ArrowRight className="h-4 w-4" />
                Try recommended
            </button>
        </div>
    );
}
