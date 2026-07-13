import { Link } from '@inertiajs/react';
import { Play } from 'lucide-react';
import type { GameCardData } from '@/components/game-card';
import { getGameEmoji } from '@/components/game-card';
import { getCategoryColor } from '@/lib/game-categories';
import { show as gamesShow } from '@/routes/games';

type GameHeroCardProps = {
    game: GameCardData;
    position: number;
    total: number;
    playAllowed?: boolean;
};

export function GameHeroCard({
    game,
    playAllowed = true,
}: GameHeroCardProps) {
    const color = getCategoryColor(game.category ?? 'Other');

    const content = (
        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
            {game.imagePath ? (
                <img
                    src={game.imagePath}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
            ) : (
                <div className="flex h-full w-full items-center justify-center">
                    <span
                        className="text-6xl drop-shadow-sm sm:text-7xl lg:text-8xl"
                        aria-hidden
                    >
                        {getGameEmoji(game.name)}
                    </span>
                </div>
            )}

            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />

            {playAllowed && (
                <span className="absolute right-3 bottom-3 flex size-12 items-center justify-center rounded-full bg-white text-duo-text shadow-[0_4px_0_rgba(0,0,0,0.2)] transition-transform duration-200 group-hover:scale-110 group-active:scale-95 sm:size-14">
                    <Play
                        className="size-5 translate-x-[1px] sm:size-6"
                        fill="currentColor"
                        style={{ color }}
                    />
                </span>
            )}

            <div className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 p-4 pr-16 sm:p-5 sm:pr-20">
                <h2 className="truncate text-lg font-black tracking-tight text-white drop-shadow-md sm:text-xl lg:text-2xl">
                    {game.name}
                </h2>
            </div>
        </div>
    );

    const className =
        'group relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-[2rem] bg-white shadow-[0_10px_0_rgba(0,0,0,0.15)] ring-4 ring-white/70 transition-all duration-200';

    if (!playAllowed) {
        return (
            <div
                className={`${className} cursor-not-allowed opacity-80`}
                aria-disabled
            >
                {content}
            </div>
        );
    }

    return (
        <Link
            href={gamesShow.url(game.routePath)}
            className={`${className} hover:-translate-y-1 hover:shadow-[0_14px_0_rgba(0,0,0,0.15)] active:translate-y-1 active:shadow-[0_5px_0_rgba(0,0,0,0.15)]`}
        >
            {content}
        </Link>
    );
}
