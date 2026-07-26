import { Link } from '@inertiajs/react';
import { Home } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useGameCompletionState } from '@/components/game/game-play-context';
import { useGameVoice } from '@/hooks/use-game-voice';
import { playCheer } from '@/lib/feedback';
import { show as gamesShow } from '@/routes/games';

interface RewardOverlayProps {
    stars: number;
    gameRoute?: string;
}

/** Full-screen celebration shown after a game is completed. */
export function RewardOverlay({ stars, gameRoute }: RewardOverlayProps) {
    const [show, setShow] = useState(false);
    const { nextGameRoute, queueResolved } = useGameCompletionState();
    const { success } = useGameVoice();

    useEffect(() => {
        const timer = setTimeout(() => setShow(true), 300);
        playCheer();
        success('Great job!');

        return () => clearTimeout(timer);
    }, [success]);

    const continueHref =
        queueResolved && nextGameRoute
            ? gamesShow.url(nextGameRoute)
            : '/dashboard';

    return (
        <div
            className={`fixed inset-0 z-50 flex h-dvh flex-col items-center justify-center overflow-hidden kid-game-shell-bg px-5 text-center motion-safe:transition-all motion-safe:duration-500 ${
                show ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
            }`}
            style={{ backgroundImage: 'url(/asset/game-bg.png)' }}
        >
            <div className="flex -space-x-1 sm:space-x-1">
                {[0, 1, 2].map((flowerIndex) => (
                    <img
                        key={flowerIndex}
                        src="/asset/flower.png"
                        alt=""
                        aria-hidden="true"
                        className="size-16 object-contain drop-shadow-[0_3px_2px_rgba(85,53,17,0.25)] sm:size-20 lg:size-24 motion-safe:transition-all motion-safe:duration-500"
                        style={{
                            opacity: flowerIndex < stars ? 1 : 0.2,
                            transform: show
                                ? 'scale(1) rotate(0deg)'
                                : 'scale(0) rotate(-30deg)',
                            transitionDelay: `${flowerIndex * 0.15}s`,
                            filter:
                                flowerIndex < stars ? 'none' : 'grayscale(1)',
                        }}
                    />
                ))}
            </div>

            <h2 className="mt-1 text-4xl font-black tracking-tight text-[#4b2f18] drop-shadow-[0_2px_0_rgba(255,238,185,0.65)] sm:text-5xl lg:text-6xl">
                Great Job!
            </h2>

            <div className="mt-5 flex w-full max-w-xs flex-col gap-3 sm:mt-6 sm:gap-4">
                {gameRoute && (
                    <Link
                        href="/dashboard"
                        className="btn-kid-result-home w-full px-6 py-3 text-lg sm:py-3.5"
                    >
                        <Home
                            className="size-5 fill-current sm:size-6"
                            strokeWidth={3}
                            aria-hidden="true"
                        />
                        Home
                    </Link>
                )}
                <Link
                    href={continueHref}
                    prefetch
                    className={`btn-kid-result-continue w-full px-6 py-3 text-lg tracking-wide uppercase sm:py-3.5 sm:text-xl ${
                        gameRoute ? '' : 'mt-2'
                    } ${
                        !queueResolved ? 'pointer-events-none opacity-70' : ''
                    }`}
                    aria-disabled={!queueResolved}
                >
                    Continue
                </Link>
            </div>
        </div>
    );
}
