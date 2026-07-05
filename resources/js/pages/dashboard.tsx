import { Head } from '@inertiajs/react';
import {
    Flame,
    Gem,
    Sparkles,
    Star,
    Trophy,
    Zap,
} from 'lucide-react';
import type { GameCardData } from '@/components/game-card';
import { GameListPage } from '@/components/games/game-list-page';
import { useCurrentProfile } from '@/lib/store';

interface DashboardProps {
    games: GameCardData[];
    hasActiveAccount: boolean;
    freeGamesLimit: number;
    recommendedCategory: string;
    demoPrice: number;
}

export default function Dashboard({
    games,
    hasActiveAccount,
    freeGamesLimit,
    recommendedCategory,
    demoPrice,
}: DashboardProps) {
    const profile = useCurrentProfile();
    const streakCount = 5;
    const gemCount = 120;

    return (
        <>
            <Head title="Dashboard" />

            <GameListPage
                games={games}
                recommendedCategory={recommendedCategory}
                demoPrice={demoPrice}
                showCategoryIcons
                unlockModalVariant="compact"
                header={
                    <>
                        {profile && (
                            <div className="flex flex-col gap-3 border-b-2 border-duo-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-duo-border bg-duo-yellowlight text-xl shadow-[0_2px_0_var(--color-duo-shadow)] sm:h-12 sm:w-12 sm:text-2xl">
                                        {profile.avatar}
                                    </span>
                                    <div>
                                        <h2 className="text-lg font-black text-duo-text">
                                            {profile.name}
                                        </h2>
                                        <div className="flex items-center gap-3 text-sm font-bold text-duo-textlight">
                                            <span className="flex items-center gap-1">
                                                <Trophy className="h-4 w-4 text-duo-orange" />
                                                Lv.{profile.level}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Star
                                                    className="h-4 w-4 fill-duo-orange text-duo-orange"
                                                />
                                                {profile.xp} XP
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 self-start sm:gap-4 sm:self-auto">
                                    <div className="flex items-center gap-1.5 rounded-xl border-2 border-duo-border bg-white px-3 py-1.5 shadow-[0_2px_0_var(--color-duo-shadow)]">
                                        <Flame className="h-5 w-5 fill-duo-red text-duo-red" />
                                        <span className="text-base font-black text-duo-text">
                                            {streakCount}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 rounded-xl border-2 border-duo-border bg-white px-3 py-1.5 shadow-[0_2px_0_var(--color-duo-shadow)]">
                                        <Gem className="h-5 w-5 fill-duo-blue text-duo-blue" />
                                        <span className="text-base font-black text-duo-text">
                                            {gemCount}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="border-shadowred relative overflow-hidden rounded-2xl border-b-4 bg-duo-darkred px-4 py-4 text-white sm:px-6 sm:py-5">
                            <img
                                src="/asset/maskot/maskot_waving.png"
                                alt="Maskot waving"
                                className="absolute right-4 bottom-0 h-28 w-28 object-contain select-none sm:h-36 sm:w-36"
                            />

                            <div className="relative z-10 max-w-lg space-y-3">
                                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-black tracking-[0.15em] uppercase">
                                    <Sparkles className="h-3.5 w-3.5" />
                                    Recommended
                                </div>
                                <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                                    {recommendedCategory}
                                </h1>
                                <p className="text-sm leading-relaxed text-white/80">
                                    Start with the first {freeGamesLimit} games
                                    for free.{' '}
                                    {hasActiveAccount
                                        ? 'Your premium account unlocks every game!'
                                        : 'Upgrade to premium to unlock the full library.'}
                                </p>
                                <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-white/30 bg-white/15 px-4 py-1.5 text-xs font-black tracking-wider uppercase">
                                    <Zap className="h-3.5 w-3.5" />
                                    {freeGamesLimit} FREE GAMES
                                </div>
                            </div>
                        </div>
                    </>
                }
            />
        </>
    );
}
