import { Link } from '@inertiajs/react';
import { PlayCircle } from 'lucide-react';
import type { GameCardData } from '@/components/game-card';
import { getGameEmoji } from '@/components/game-card';
import { getCategoryColor } from '@/lib/game-categories';
import { show as gamesShow } from '@/routes/games';

type GameHeroCardProps = {
    game: GameCardData;
    position: number;
    total: number;
};

export function GameHeroCard({ game, position, total }: GameHeroCardProps) {
    const color = getCategoryColor(game.category ?? 'Other');
    const label =
        position === 1
            ? 'Up next'
            : position === 2
              ? 'Next'
              : `${position} of ${total}`;

    return (
        <Link
            href={gamesShow.url(game.routePath)}
            className="group flex h-full w-full min-w-0 flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-[0_8px_0_rgba(0,0,0,0.12)] transition-transform active:translate-y-1 active:shadow-[0_4px_0_rgba(0,0,0,0.12)] sm:rounded-[2rem]"
        >
            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-gradient-to-b from-white to-[#F5F8FC]">
                {game.imagePath ? (
                    <img
                        src={game.imagePath}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <span
                        className="text-5xl sm:text-6xl lg:text-7xl"
                        aria-hidden
                    >
                        {getGameEmoji(game.name)}
                    </span>
                )}

                <span className="absolute top-3 left-3 rounded-full bg-black/35 px-3 py-1 text-[10px] font-black tracking-wider text-white uppercase backdrop-blur-sm sm:text-xs">
                    {label}
                </span>
            </div>

            <div
                className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-3.5"
                style={{ backgroundColor: color }}
            >
                <div className="min-w-0">
                    <h2 className="truncate text-base font-extrabold tracking-tight text-white sm:text-lg lg:text-xl">
                        {game.name}
                    </h2>
                    <p className="mt-0.5 truncate text-xs font-semibold text-white/90 sm:text-sm">
                        {game.category ?? 'Game'}
                    </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-xs font-black tracking-wider text-white uppercase">
                    <PlayCircle className="size-3.5" fill="white" />
                    Play
                </span>
            </div>
        </Link>
    );
}
