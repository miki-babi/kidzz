import { Head } from '@inertiajs/react';
import type { GameCardData } from '@/components/game-card';
import {
    CategoryHeroCard,
    type CategoryCardData,
} from '@/components/dashboard/category-hero-card';
import { GameHeroCard } from '@/components/dashboard/game-hero-card';

interface QueueProgress {
    completed: number;
    total: number;
}

interface DashboardCategory {
    name: string;
    count: number;
    imagePath: string | null;
}

interface DashboardProps {
    childName: string | null;
    queuedGames: GameCardData[];
    games: GameCardData[];
    demoPrice: number;
    queueProgress: QueueProgress;
    categories: DashboardCategory[];
}

function buildCategoriesFromGames(games: GameCardData[]): CategoryCardData[] {
    const map = new Map<string, CategoryCardData>();

    for (const game of games) {
        const name = game.category ?? 'Other';

        if (name === 'Recommended') {
            continue;
        }

        const existing = map.get(name);

        if (existing) {
            existing.count += 1;
            if (!existing.imagePath && game.imagePath && !game.is_locked) {
                existing.imagePath = game.imagePath;
            }
        } else {
            map.set(name, {
                name,
                count: 1,
                imagePath:
                    !game.is_locked && game.imagePath ? game.imagePath : null,
            });
        }
    }

    return [...map.values()];
}

export default function Dashboard({
    queuedGames,
    categories: serverCategories,
    games,
}: DashboardProps) {
    const categories =
        serverCategories.length > 0
            ? serverCategories
            : buildCategoriesFromGames(games);

    const showQueuedGames = queuedGames.length > 0;

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex min-h-0 w-full flex-1 snap-x snap-mandatory items-end gap-3 overflow-x-auto overscroll-x-contain pt-[38dvh] pr-4 pb-6 no-scrollbar scroll-pl-6 pl-6 sm:gap-4 sm:scroll-pl-8 sm:pt-[40dvh] sm:pr-6 sm:pb-8 sm:pl-8 lg:gap-5 lg:scroll-pl-10 lg:pr-8 lg:pb-10 lg:pl-10">
                {showQueuedGames
                    ? queuedGames.map((game, index) => (
                          <div
                              key={game.id}
                              className="flex h-[min(260px,42dvh)] w-[calc(100vw-3.5rem)] shrink-0 snap-start sm:h-[min(280px,44dvh)] sm:w-[calc((100vw-4.5rem-1rem)/2)] lg:w-[calc((100vw-5.5rem-2.5rem)/3)]"
                          >
                              <GameHeroCard
                                  game={game}
                                  position={index + 1}
                                  total={queuedGames.length}
                              />
                          </div>
                      ))
                    : categories.map((category) => (
                          <div
                              key={category.name}
                              className="flex h-[min(260px,42dvh)] w-[calc(100vw-3.5rem)] shrink-0 snap-start sm:h-[min(280px,44dvh)] sm:w-[calc((100vw-4.5rem-1rem)/2)] lg:w-[calc((100vw-5.5rem-2.5rem)/3)]"
                          >
                              <CategoryHeroCard category={category} />
                          </div>
                      ))}

                {!showQueuedGames && categories.length === 0 && (
                    <div className="flex flex-1 items-center justify-center rounded-[2rem] bg-white/40 px-6 py-12 text-center">
                        <p className="text-lg font-extrabold text-[#1a4a6b]">
                            Games are coming soon!
                        </p>
                    </div>
                )}
            </div>
        </>
    );
}
