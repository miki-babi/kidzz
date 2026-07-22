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
import type { PlayHistoryEntry } from '@/components/games/play-history-section';
import { ParentsPageHeader } from '@/components/parents/parents-page-header';
import { ParentsPageShell } from '@/components/parents/parents-page-shell';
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
    play_history: PlayHistoryEntry[];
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

            <ParentsPageShell>
                <ParentsPageHeader
                    title="Game Results"
                    subtitle="View scores and progress across all games"
                    active="results"
                />

                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                    {results.map((r) => {
                        const isActive = activeCategory === r.category;

                        return (
                            <button
                                key={r.category}
                                type="button"
                                onClick={() => setActiveCategory(r.category)}
                                className={`inline-flex shrink-0 items-center gap-2 rounded-xl border-2 px-4 py-2 text-xs font-black tracking-wider whitespace-nowrap uppercase transition-all active:translate-y-0.5 sm:px-5 sm:py-2.5 sm:text-sm ${
                                    isActive
                                        ? 'border-duo-darkred bg-duo-red text-white shadow-[0_3px_0_var(--color-duo-redshadow)] hover:translate-y-px hover:shadow-[0_2px_0_var(--color-duo-redshadow)]'
                                        : 'border-duo-border bg-white text-duo-textlight shadow-[0_2px_0_var(--color-duo-shadow)] hover:translate-y-px hover:bg-duo-surface hover:shadow-[0_1px_0_var(--color-duo-shadow)]'
                                }`}
                            >
                                {r.category}
                            </button>
                        );
                    })}
                </div>

                {categoryResults && categoryResults.games.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {categoryResults.games.map((game) => (
                            <div
                                key={game.id}
                                className="overflow-hidden rounded-2xl border-2 border-duo-border bg-white shadow-[0_4px_0_var(--color-duo-shadow)]"
                            >
                                <div className="flex items-center gap-4 border-b-2 border-duo-border bg-duo-redlight p-5">
                                    {game.imagePath ? (
                                        <img
                                            src={game.imagePath}
                                            alt={game.name}
                                            className="size-16 rounded-2xl border-2 border-duo-border object-cover"
                                        />
                                    ) : (
                                        <div className="flex size-16 items-center justify-center rounded-2xl border-2 border-duo-border bg-duo-surface">
                                            <Gamepad2 className="size-8 text-duo-textlight" />
                                        </div>
                                    )}
                                    <div className="flex-1">
                                        <h3 className="text-lg font-black text-duo-text">
                                            {game.name}
                                        </h3>
                                        <Link
                                            href={gamesShow.url(game.routePath)}
                                            className="inline-flex items-center gap-1 text-sm font-bold text-duo-red hover:text-duo-darkred"
                                        >
                                            Play again{' '}
                                            <ArrowLeft className="size-3 rotate-180" />
                                        </Link>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-px bg-duo-border">
                                    <div className="flex flex-col items-center gap-1 bg-white p-4">
                                        <Trophy className="size-5 text-duo-orange" />
                                        <span className="text-2xl font-black text-duo-text">
                                            {game.best_score ?? '-'}
                                        </span>
                                        <span className="text-xs font-bold text-duo-textlight">
                                            Best Score
                                        </span>
                                    </div>
                                    <div className="flex flex-col items-center gap-1 bg-white p-4">
                                        <Gamepad2 className="size-5 text-duo-blue" />
                                        <span className="text-2xl font-black text-duo-text">
                                            {game.times_played}
                                        </span>
                                        <span className="text-xs font-bold text-duo-textlight">
                                            Times Played
                                        </span>
                                    </div>
                                    <div className="flex flex-col items-center gap-1 bg-white p-4">
                                        <Clock className="size-5 text-duo-purple" />
                                        <span className="text-2xl font-black text-duo-text">
                                            {formatDuration(
                                                game.total_duration,
                                            )}
                                        </span>
                                        <span className="text-xs font-bold text-duo-textlight">
                                            Total Time
                                        </span>
                                    </div>
                                    <div className="flex flex-col items-center gap-1 bg-white p-4">
                                        <BarChart3 className="size-5 text-duo-green" />
                                        <span className="text-center text-xs leading-tight font-bold text-duo-textlight">
                                            Last played
                                        </span>
                                        <span className="text-center text-sm font-black text-duo-text">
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
                    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-duo-border bg-white py-20 shadow-[0_4px_0_var(--color-duo-shadow)]">
                        <Star className="size-16 text-duo-textlight" />
                        <p className="text-lg font-bold text-duo-textlight">
                            No games played yet in this category.
                        </p>
                        <Link href={dashboard.url()} className="btn-duo-red">
                            Start Playing
                        </Link>
                    </div>
                )}
            </ParentsPageShell>
        </>
    );
}
