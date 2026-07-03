import { Head, router, usePage } from '@inertiajs/react';
import { Lock, Sparkles, X, Zap, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import GameCard from '@/components/game-card';
import type { GameCardData } from '@/components/game-card';
import { TryAgainBanner } from '@/components/try-again-banner';
import {
    getLastFailedGame,
    type LastFailedGame,
} from '@/lib/game-session';

interface GamesProps {
    games: GameCardData[];
    hasActiveAccount: boolean;
    freeGamesLimit: number;
    recommendedCategory: string;
    demoPrice: number;
}

function currency(price: number): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(price);
}

export default function Games({
    games,
    hasActiveAccount,
    freeGamesLimit,
    recommendedCategory,
    demoPrice,
}: GamesProps) {
    const { flash } = usePage().props as {
        flash?: { status?: string };
    };
    const categories = useMemo(
        () => [...new Set(games.map((game) => game.category ?? 'Other'))],
        [games],
    );
    const [activeCategory, setActiveCategory] = useState(recommendedCategory);
    const [selectedGame, setSelectedGame] = useState<GameCardData | null>(null);
    const [lastFailedGame, setLastFailedGame] = useState<LastFailedGame | null>(
        null,
    );

    const visibleGames = games.filter(
        (game) => (game.category ?? 'Other') === activeCategory,
    );

    useEffect(() => {
        setLastFailedGame(getLastFailedGame());
    }, []);

    return (
        <>
            <Head title="Games" />

            <main>
                <section className="py-6 sm:py-10">
                        <div className="page-container flex flex-col gap-5 sm:gap-8">
                            <div>
                                <h2 className="text-xl font-extrabold tracking-tight text-[#3C3C3C] sm:text-2xl dark:text-white">
                                    Choose a category
                                </h2>
                                <p className="mt-1 text-xs font-semibold text-[#777777] sm:text-sm">
                                    The recommended category is highlighted
                                    first.
                                </p>
                            </div>

                            {lastFailedGame && (
                                <TryAgainBanner game={lastFailedGame} />
                            )}

                            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                                {categories.map((category) => {
                                    const isActive =
                                        activeCategory === category;

                                    return (
                                        <button
                                            key={category}
                                            onClick={() =>
                                                setActiveCategory(category)
                                            }
                                            className={`inline-flex shrink-0 items-center gap-2 rounded-xl border-2 px-4 py-2 text-xs font-black tracking-wider whitespace-nowrap uppercase transition-all active:translate-y-0.5 sm:px-5 sm:py-2.5 sm:text-sm ${
                                                isActive
                                                    ? 'border-[#D62B2B] bg-[#FF4B4B] text-white shadow-[0_3px_0_#B30000] hover:translate-y-px hover:shadow-[0_2px_0_#B30000]'
                                                    : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_2px_0_#C4C4C4] hover:translate-y-px hover:bg-neutral-50 hover:shadow-[0_1px_0_#C4C4C4]'
                                            }`}
                                        >
                                            {category}
                                            {category ===
                                                recommendedCategory && (
                                                <span className="ml-1 inline-flex items-center gap-0.5 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-extrabold tracking-widest uppercase">
                                                    <Sparkles className="h-3 w-3" />{' '}
                                                    Best
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            {visibleGames.length > 0 ? (
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
                                    {visibleGames.map((game) => (
                                        <GameCard
                                            key={game.id}
                                            game={game}
                                            href={`/games/${game.routePath}`}
                                            onLockedClick={() =>
                                                setSelectedGame(game)
                                            }
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="card-duo p-10 text-center sm:p-16">
                                    <div className="mb-4 text-5xl sm:text-6xl">
                                        🎮
                                    </div>
                                    <p className="text-base font-bold text-[#777777] sm:text-lg">
                                        No games found in this category yet.
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>
                </main>

            {selectedGame && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#3C3C3C]/70 p-4 backdrop-blur-sm sm:items-center">
                    <div className="relative w-full max-w-lg card-duo p-6 shadow-2xl sm:p-8">
                        <button
                            type="button"
                            onClick={() => setSelectedGame(null)}
                            className="absolute top-3 right-3 rounded-full p-2 text-[#777777] transition hover:bg-[#F7F7F7] hover:text-[#3C3C3C] dark:hover:bg-zinc-900 sm:top-4 sm:right-4"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        <div className="space-y-5 text-center sm:space-y-6">
                            <div className="mx-auto flex h-16 w-16 float-duo items-center justify-center rounded-full bg-[#FFC800] text-4xl shadow-md sm:h-20 sm:w-20 sm:text-5xl">
                                🦁
                            </div>

                            <div className="inline-flex items-center gap-2 rounded-full bg-[#FF4B4B]/10 px-4 py-2 text-xs font-extrabold tracking-wider text-[#FF4B4B] uppercase">
                                <Lock className="h-4 w-4" />
                                Premium Game
                            </div>

                            <div>
                                <h3 className="text-xl font-extrabold tracking-tight text-[#3C3C3C] sm:text-2xl dark:text-white">
                                    Unlock {selectedGame.name}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-[#777777]">
                                    This is a demo payment flow. Pay{' '}
                                    {currency(demoPrice)} to unlock premium
                                    access and open all locked games.
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3 sm:p-4">
                                    <div className="text-[10px] font-extrabold tracking-widest text-[#777777] uppercase sm:text-[11px]">
                                        Plan
                                    </div>
                                    <div className="mt-1 flex items-center justify-center gap-1 text-base font-extrabold text-[#3C3C3C] sm:text-lg dark:text-white">
                                        <Star className="h-4 w-4 text-[#FFC800]" />{' '}
                                        Premium
                                    </div>
                                </div>
                                <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3 sm:p-4">
                                    <div className="text-[10px] font-extrabold tracking-widest text-[#777777] uppercase sm:text-[11px]">
                                        Price
                                    </div>
                                    <div className="mt-1 text-base font-extrabold text-[#58CC02] sm:text-lg">
                                        {currency(demoPrice)}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={() => setSelectedGame(null)}
                                    className="btn-duo-outline inline-flex flex-1 items-center justify-center px-5 py-3 text-sm"
                                >
                                    Not now
                                </button>
                                <button
                                    type="button"
                                    onClick={() => router.visit('/pay')}
                                    className="btn-duo-green inline-flex flex-1 items-center justify-center px-5 py-3 text-sm shadow-md glow-duo"
                                >
                                    <Zap className="h-4 w-4" /> Unlock Now
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
