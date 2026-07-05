import { Link } from '@inertiajs/react';
import { RotateCcw } from 'lucide-react';
import type { LastFailedGame } from '@/lib/game-session';
import { show as gamesShow } from '@/routes/games';

export function TryAgainBanner({ game }: { game: LastFailedGame }) {
    return (
        <div className="flex flex-col gap-3 rounded-2xl border-2 border-duo-red bg-duo-redlight px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <p className="text-xs font-black tracking-wider text-duo-red uppercase">
                    Keep practicing
                </p>
                <p className="text-sm font-bold text-duo-text sm:text-base">
                    Try <span className="font-black">{game.name}</span> again
                </p>
            </div>
            <Link
                href={gamesShow.url(game.routePath)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-duo-red px-4 py-2.5 text-sm font-black tracking-wide text-white uppercase shadow-[0_3px_0_var(--color-duo-redshadow)] transition-all active:translate-y-0.5"
            >
                <RotateCcw className="h-4 w-4" />
                Try Again
            </Link>
        </div>
    );
}
