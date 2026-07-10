import { Link } from '@inertiajs/react';
import { Play, Sparkles } from 'lucide-react';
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
    // const label =
    //     position === 1
    //         ? 'Up next'
    //         : position === 2
    //           ? 'Next up'
    //           : `${position} of ${total}`;

    return (
        <Link
            href={gamesShow.url(game.routePath)}
            className="group relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-[2rem] bg-white shadow-[0_10px_0_rgba(0,0,0,0.15)] ring-4 ring-white/70 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_0_rgba(0,0,0,0.15)] active:translate-y-1 active:shadow-[0_5px_0_rgba(0,0,0,0.15)]"
        >
            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
                {game.imagePath ? (
                    <img
                        src={game.imagePath}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                ) : (
                    <div
                        className="flex h-full w-full items-center justify-center"
                        // style={{
                        //     // background: `linear-gradient(160deg, ${color} 0%, rgba(255,255,255,0.35) 140%)`,
                        // }}
                    >
                        <span
                            className="text-6xl drop-shadow-sm sm:text-7xl lg:text-8xl"
                            aria-hidden
                        >
                            {getGameEmoji(game.name)}
                        </span>
                    </div>
                )}

                {/* Bottom gradient so title stays legible over any image */}
                <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />

                {/* Position badge */}
                {/* <span
                    className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-black tracking-wider text-white uppercase shadow-md sm:text-xs"
                    style={{ backgroundColor: color }}
                >
                    <Sparkles className="size-3" aria-hidden />
                    {label}
                </span> */}

                {/* Floating play button */}
                <span className="absolute right-3 bottom-3 flex size-12 items-center justify-center rounded-full bg-white text-duo-text shadow-[0_4px_0_rgba(0,0,0,0.2)] transition-transform duration-200 group-hover:scale-110 group-active:scale-95 sm:size-14">
                    <Play
                        className="size-5 translate-x-[1px] sm:size-6"
                        fill="currentColor"
                        style={{ color }}
                    />
                </span>

                {/* Title block over the image */}
                <div className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 p-4 pr-16 sm:p-5 sm:pr-20">
                    {/* <span
                        className="w-fit rounded-full px-2 py-0.5 text-[9px] font-black tracking-wider uppercase sm:text-[10px]"
                        style={{ backgroundColor: color, color: 'white' }}
                    >
                        {game.category ?? 'Game'}
                    </span> */}
                    <h2 className="truncate text-lg font-black tracking-tight text-white drop-shadow-md sm:text-xl lg:text-2xl">
                        {game.name}
                    </h2>
                </div>
            </div>
        </Link>
    );
}
