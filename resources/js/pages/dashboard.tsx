import { Head } from '@inertiajs/react';
import {
    CategoryHeroCard
    
} from '@/components/dashboard/category-hero-card';
import type {CategoryCardData} from '@/components/dashboard/category-hero-card';
import { GameHeroCard } from '@/components/dashboard/game-hero-card';
import type { GameCardData } from '@/components/game-card';
import { PlayBlockedBanner } from '@/components/kid/play-blocked-banner';
import type { PlayAccess } from '@/types/play-access';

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
    play_access?: PlayAccess | null;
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
    queuedGames = [],
    categories: serverCategories = [],
    games = [],
    play_access = null,
}: DashboardProps) {
    const categories =
        serverCategories.length > 0
            ? serverCategories
            : buildCategoriesFromGames(games);

    const showQueuedGames = queuedGames.length > 0;
    const playAllowed = play_access?.allowed !== false;

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden">
                {play_access && !play_access.allowed && (
                    <PlayBlockedBanner playAccess={play_access} />
                )}

                {/* Keeps cards at waistline without stacking viewport units */}
                <div className="min-h-0 flex-[1.15]" aria-hidden />

                <div className="flex h-[52%] pt-2 max-h-[280px] min-h-[180px] w-full shrink-0 snap-x snap-mandatory items-stretch gap-3 overflow-x-auto overscroll-x-contain pr-4 pb-4 no-scrollbar scroll-pl-6 pl-6 sm:max-h-[320px] sm:gap-4 sm:scroll-pl-8 sm:pr-6 sm:pb-6 sm:pl-8 lg:max-h-[360px] lg:gap-5 lg:scroll-pl-10 lg:pr-8 lg:pb-8 lg:pl-10">
                    {showQueuedGames
                        ? queuedGames.map((game, index) => (
                              <div
                                  key={game.id}
                                  className="flex h-full w-[calc(100vw-3.5rem)] shrink-0 snap-start sm:w-[calc((100vw-4.5rem-1rem)/2)] lg:w-[calc((100vw-5.5rem-2.5rem)/3)]"
                              >
                                  <GameHeroCard
                                      game={game}
                                      position={index + 1}
                                      total={queuedGames.length}
                                      playAllowed={playAllowed}
                                  />
                              </div>
                          ))
                        : categories.map((category) => (
                              <div
                                  key={category.name}
                                  className="flex h-full w-[calc(100vw-3.5rem)] shrink-0 snap-start sm:w-[calc((100vw-4.5rem-1rem)/2)] lg:w-[calc((100vw-5.5rem-2.5rem)/3)]"
                              >
                                  <CategoryHeroCard
                                      category={category}
                                      playAllowed={playAllowed}
                                  />
                              </div>
                          ))}

                    {!showQueuedGames && categories.length === 0 && (
                        <div className="flex h-full flex-1 items-center justify-center rounded-[2rem] bg-white/40 px-6 text-center">
                            <p className="text-lg font-extrabold text-[#1a4a6b]">
                                Games are coming soon!
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
