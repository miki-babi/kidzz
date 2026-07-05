import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    BarChart3,
    Clock,
    Gamepad2,
    Star,
    Trophy,
} from 'lucide-react';
import { useState } from 'react';
import { PlayHistorySection } from '@/components/games/play-history-section';
import { formatDate, formatDuration } from '@/lib/formatters';
import { dashboard } from '@/routes';
import { show as gamesShow } from '@/routes/games';

interface GameResult {
    id: number;
    name: string;
    routePath: string;
    imagePath: string | null;
    best_score: number | null;
    times_played: number;
    last_played: string | null;
    total_duration: number;
    play_history: import('@/components/games/play-history-section').PlayHistoryEntry[];
}

interface CategoryResults {
    category: string;
    games: GameResult[];
}

interface ResultsProps {
    results: CategoryResults[];
}

export default function Results({ results }: ResultsProps) {
    const [activeCategory, setActiveCategory] = useState(
        results[0]?.category ?? '',
    );

    const categoryResults = results.find((r) => r.category === activeCategory);

    return (
        <>
            <Head title="Game Results" />

            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight">
                            Game Results
                        </h1>
                        <p className="mt-1 text-sm font-medium text-neutral-500">
                            View your scores and progress across all games
                        </p>
                    </div>
                </div>

                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
                    {results.map((r) => (
                        <button
                            key={r.category}
                            type="button"
                            onClick={() => setActiveCategory(r.category)}
                            className={`rounded-full px-6 py-3 text-sm font-black whitespace-nowrap transition-all ${
                                activeCategory === r.category
                                    ? 'bg-duo-red text-white shadow-lg'
                                    : 'bg-neutral-100 text-neutral-600 hover:bg-duo-lightred hover:text-duo-red'
                            }`}
                        >
                            {r.category}
                        </button>
                    ))}
                </div>

                {categoryResults && categoryResults.games.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
                        {categoryResults.games.map((game) => (
                            <div
                                key={game.id}
                                className="overflow-hidden rounded-3xl border border-neutral-100 bg-white shadow-md"
                            >
                                <div className="flex items-center gap-4 bg-gradient-to-br from-duo-lightred to-orange-50 p-5">
                                    {game.imagePath ? (
                                        <img
                                            src={game.imagePath}
                                            alt={game.name}
                                            className="size-16 rounded-2xl object-cover shadow-sm"
                                        />
                                    ) : (
                                        <div className="flex size-16 items-center justify-center rounded-2xl bg-neutral-200 text-3xl">
                                            <Gamepad2 className="size-8 text-neutral-400" />
                                        </div>
                                    )}
                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-neutral-900">
                                            {game.name}
                                        </h3>
                                        <Link
                                            href={gamesShow.url(game.routePath)}
                                            className="inline-flex items-center gap-1 text-sm font-semibold text-duo-red hover:text-duo-darkred"
                                        >
                                            Play again{' '}
                                            <ArrowLeft className="size-3 rotate-180" />
                                        </Link>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-px bg-neutral-100">
                                    <div className="flex flex-col items-center gap-1 bg-white p-4">
                                        <Trophy className="size-5 text-amber-500" />
                                        <span className="text-2xl font-black text-neutral-900">
                                            {game.best_score ?? '-'}
                                        </span>
                                        <span className="text-xs font-medium text-neutral-400">
                                            Best Score
                                        </span>
                                    </div>
                                    <div className="flex flex-col items-center gap-1 bg-white p-4">
                                        <Gamepad2 className="size-5 text-blue-500" />
                                        <span className="text-2xl font-black text-neutral-900">
                                            {game.times_played}
                                        </span>
                                        <span className="text-xs font-medium text-neutral-400">
                                            Times Played
                                        </span>
                                    </div>
                                    <div className="flex flex-col items-center gap-1 bg-white p-4">
                                        <Clock className="size-5 text-purple-500" />
                                        <span className="text-2xl font-black text-neutral-900">
                                            {formatDuration(
                                                game.total_duration,
                                            )}
                                        </span>
                                        <span className="text-xs font-medium text-neutral-400">
                                            Total Time
                                        </span>
                                    </div>
                                    <div className="flex flex-col items-center gap-1 bg-white p-4">
                                        <BarChart3 className="size-5 text-green-500" />
                                        <span className="text-center text-xs leading-tight font-medium text-neutral-400">
                                            Last played
                                        </span>
                                        <span className="text-center text-sm font-bold text-neutral-700">
                                            {formatDate(game.last_played)}
                                        </span>
                                    </div>
                                </div>

                                <PlayHistorySection
                                    history={game.play_history ?? []}
                                />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center gap-4 py-20 text-neutral-400">
                        <Star className="size-16" />
                        <p className="text-lg font-medium">
                            No games played yet in this category.
                        </p>
                        <Link
                            href={dashboard.url()}
                            className="rounded-full bg-duo-red px-6 py-3 text-sm font-black text-white shadow-lg transition-colors hover:bg-duo-darkred"
                        >
                            Start Playing
                        </Link>
                    </div>
                )}
            </div>
        </>
    );
}
