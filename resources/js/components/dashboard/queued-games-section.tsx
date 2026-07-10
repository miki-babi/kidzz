import { Link } from '@inertiajs/react';
import { Lock, PlayCircle } from 'lucide-react';
import type { GameCardData } from '@/components/game-card';
import { getGameEmoji } from '@/components/game-card';
import { show as gamesShow } from '@/routes/games';

interface QueuedGameCardProps {
    game: GameCardData;
    position: number;
    onLockedClick?: (game: GameCardData) => void;
}

const positionLabels = ['Up next', 'Next'] as const;

export function QueuedGameCard({
    game,
    position,
    onLockedClick,
}: QueuedGameCardProps) {
    const label = positionLabels[position - 1] ?? `#${position}`;

    const card = (
        <article
            className={`group flex h-full flex-col overflow-hidden rounded-2xl border-2 transition-all duration-200 ${
                game.is_locked
                    ? 'border-neutral-200 bg-neutral-50'
                    : 'border-duo-border bg-white hover:-translate-y-0.5 hover:shadow-[0_4px_0_var(--color-duo-shadow)]'
            }`}
        >
            <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-duo-surface to-white">
                {game.imagePath ? (
                    <img
                        src={game.imagePath}
                        alt={game.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center">
                        <span className="text-4xl sm:text-5xl">
                            {getGameEmoji(game.name)}
                        </span>
                    </div>
                )}

                <span className="absolute top-3 left-3 rounded-full border-2 border-duo-border bg-white/95 px-2.5 py-1 text-[10px] font-black tracking-wider text-duo-text uppercase">
                    {label}
                </span>
            </div>

            <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-black text-duo-text">
                        {game.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-2 text-xs font-medium text-duo-textlight">
                        {game.description ?? 'A playful learning activity.'}
                    </p>
                </div>

                {game.is_locked ? (
                    <span className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-duo-orange py-2.5 text-xs font-black tracking-wider text-white uppercase shadow-[0_3px_0_#cc7800]">
                        <Lock className="size-3.5" />
                        Unlock
                    </span>
                ) : (
                    <span className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-duo-red py-2.5 text-xs font-black tracking-wider text-white uppercase shadow-[0_3px_0_var(--color-duo-redshadow)]">
                        <PlayCircle className="size-3.5" fill="white" />
                        Play
                    </span>
                )}
            </div>
        </article>
    );

    if (game.is_locked && onLockedClick) {
        return (
            <div
                role="button"
                tabIndex={0}
                onClick={() => onLockedClick(game)}
                onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onLockedClick(game);
                    }
                }}
                className="h-full cursor-pointer text-left"
            >
                {card}
            </div>
        );
    }

    return (
        <Link href={gamesShow.url(game.routePath)} className="block h-full">
            {card}
        </Link>
    );
}

interface QueuedGamesSectionProps {
    queuedGames: GameCardData[];
    onLockedClick?: (game: GameCardData) => void;
}

export function QueuedGamesSection({
    queuedGames,
    onLockedClick,
}: QueuedGamesSectionProps) {
    if (queuedGames.length === 0) {
        return (
            <section className="card-duo p-10 text-center">
                <p className="text-base font-bold text-duo-textlight">
                    Your adventure queue is loading. Check back in a moment!
                </p>
            </section>
        );
    }

    return (
        <section className="space-y-4">
            <div className="flex items-end justify-between gap-3">
                <div>
                    <h2 className="text-xl font-black text-duo-text sm:text-2xl">
                        Your Adventure Queue
                    </h2>
                    <p className="mt-1 text-sm font-medium text-duo-textlight">
                        Swipe to pick your next game
                    </p>
                </div>
                <span className="rounded-full border-2 border-duo-border bg-white px-3 py-1 text-xs font-black tracking-wider text-duo-textlight uppercase">
                    {queuedGames.length} queued
                </span>
            </div>

            <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 no-scrollbar sm:gap-5">
                {queuedGames.map((game, index) => (
                    <div
                        key={game.id}
                        className="w-[min(280px,78vw)] shrink-0 snap-center sm:w-[min(300px,40vw)]"
                    >
                        <QueuedGameCard
                            game={game}
                            position={index + 1}
                            onLockedClick={onLockedClick}
                        />
                    </div>
                ))}
            </div>
        </section>
    );
}
