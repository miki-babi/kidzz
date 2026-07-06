import { Link } from '@inertiajs/react';
import { Map, Play, Star } from 'lucide-react';
import type { GameCardData } from '@/components/game-card';
import { show as gamesShow } from '@/routes/games';

interface AdventureHeroProps {
    childName: string | null;
    nextGame: GameCardData | null;
    onLockedClick?: () => void;
}

export function AdventureHero({
    childName,
    nextGame,
    onLockedClick,
}: AdventureHeroProps) {
    const greetingName = childName?.trim() || 'there';

    const startButton = (
        <span className="inline-flex items-center justify-center gap-2 rounded-2xl bg-duo-green px-8 py-4 text-lg font-black tracking-wide text-white shadow-[0_4px_0_var(--color-duo-darkgreen)] transition-transform hover:brightness-105 active:translate-y-0.5 active:shadow-none">
            <Play className="size-5 fill-white" />
            Start Adventure
        </span>
    );

    return (
        <section className="relative overflow-hidden rounded-3xl border-2 border-duo-border bg-gradient-to-br from-duo-greenlight via-white to-duo-yellowlight shadow-[0_4px_0_var(--color-duo-shadow)]">
            <div
                aria-hidden
                className="pointer-events-none absolute -right-8 -bottom-10 opacity-20"
            >
                <Map className="size-48 text-duo-green sm:size-64" />
            </div>
            <div
                aria-hidden
                className="pointer-events-none absolute -top-6 -left-6 size-32 rounded-full bg-duo-yellow/30 blur-2xl"
            />

            <div className="relative z-10 flex flex-col items-center px-6 py-10 text-center sm:px-10 sm:py-14">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border-2 border-duo-border bg-white/80 px-4 py-1.5 text-sm font-black text-duo-text shadow-sm">
                    <Star className="size-4 fill-duo-yellow text-duo-yellow" />
                    Today&apos;s Adventure
                </div>

                <h1 className="max-w-xl text-2xl font-black text-duo-text sm:text-4xl">
                    {nextGame ? nextGame.name : 'Your next quest awaits'}
                </h1>

                <p className="mt-3 text-lg font-bold text-duo-textlight sm:text-xl">
                    Hi {greetingName}! 👋
                </p>

                <div className="mt-8">
                    {nextGame && !nextGame.is_locked ? (
                        <Link
                            href={gamesShow.url(nextGame.routePath)}
                            prefetch
                        >
                            {startButton}
                        </Link>
                    ) : nextGame && onLockedClick ? (
                        <button type="button" onClick={onLockedClick}>
                            {startButton}
                        </button>
                    ) : (
                        <Link href="/games">{startButton}</Link>
                    )}
                </div>
            </div>
        </section>
    );
}
