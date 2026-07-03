import { Link } from '@inertiajs/react';
import { RotateCcw } from 'lucide-react';
import type { LastFailedGame } from '@/lib/game-session';

export function TryAgainBanner({ game }: { game: LastFailedGame }) {
    return (
        <div className="flex flex-col gap-3 rounded-2xl border-2 border-[#FF4B4B] bg-[#FFF0F0] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <p className="text-xs font-black tracking-wider text-[#FF4B4B] uppercase">
                    Keep practicing
                </p>
                <p className="text-sm font-bold text-[#3C3C3C] sm:text-base">
                    Try <span className="font-black">{game.name}</span> again
                </p>
            </div>
            <Link
                href={`/games/${game.routePath}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF4B4B] px-4 py-2.5 text-sm font-black tracking-wide text-white uppercase shadow-[0_3px_0_#B30000] transition-all active:translate-y-0.5"
            >
                <RotateCcw className="h-4 w-4" />
                Try Again
            </Link>
        </div>
    );
}
