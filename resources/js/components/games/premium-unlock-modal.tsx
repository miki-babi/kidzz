import { router } from '@inertiajs/react';
import { Gem, Lock, Star, X, Zap } from 'lucide-react';
import type { GameCardData } from '@/components/game-card';
import { formatCurrency } from '@/lib/formatters';
import { create as payCreate } from '@/routes/pay';

interface PremiumUnlockModalProps {
    game: GameCardData;
    demoPrice: number;
    onClose: () => void;
    variant?: 'marketing' | 'compact';
}

export function PremiumUnlockModal({
    game,
    demoPrice,
    onClose,
    variant = 'marketing',
}: PremiumUnlockModalProps) {
    if (variant === 'compact') {
        return (
            <div className="fixed inset-0 z-50 flex items-end justify-center bg-neutral-950/70 p-4 backdrop-blur-sm sm:items-center">
                <div className="relative w-full max-w-md overflow-hidden rounded-2xl border-2 border-duo-border bg-white shadow-xl">
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute top-3 right-3 rounded-full p-1.5 text-white/80 transition hover:bg-white/20 hover:text-white"
                    >
                        <X className="h-5 w-5" />
                    </button>

                    <div className="space-y-5 p-6">
                        <div className="flex items-center gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-duo-border bg-duo-yellowlight shadow-[0_3px_0_var(--color-duo-shadow)]">
                                <Lock className="h-7 w-7 text-duo-orange" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-duo-text">
                                    Unlock {game.name}
                                </h3>
                                <p className="mt-1 text-sm font-medium text-duo-textlight">
                                    This is a demo payment flow. Pay{' '}
                                    {formatCurrency(demoPrice)} to unlock premium
                                    access.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-xl border-2 border-duo-border bg-duo-surface p-3">
                                <div className="text-[10px] font-black tracking-widest text-duo-textlight uppercase">
                                    Plan
                                </div>
                                <div className="mt-1 text-base font-black text-duo-text">
                                    Premium
                                </div>
                            </div>
                            <div className="rounded-xl border-2 border-duo-border bg-duo-surface p-3">
                                <div className="text-[10px] font-black tracking-widest text-duo-textlight uppercase">
                                    Price
                                </div>
                                <div className="mt-1 text-base font-black text-duo-text">
                                    {formatCurrency(demoPrice)}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 rounded-xl border-2 border-duo-border bg-white px-5 py-3 text-sm font-black tracking-wider text-duo-textlight uppercase shadow-[0_3px_0_var(--color-duo-shadow)] transition-all hover:bg-neutral-50 active:translate-y-0.5"
                            >
                                Not now
                            </button>
                            <button
                                type="button"
                                onClick={() => router.visit(payCreate.url())}
                                className="flex-1 rounded-xl bg-duo-red px-5 py-3 text-sm font-black tracking-wider text-white uppercase shadow-[0_3px_0_var(--color-duo-redshadow)] transition-all hover:bg-duo-red active:translate-y-0.5"
                            >
                                <span className="flex items-center justify-center gap-1.5">
                                    <Gem className="h-4 w-4" />
                                    Pay now
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-duo-text/70 p-4 backdrop-blur-sm sm:items-center">
            <div className="relative w-full max-w-lg card-duo p-6 shadow-2xl sm:p-8">
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-3 right-3 rounded-full p-2 text-duo-textlight transition hover:bg-duo-surface hover:text-duo-text dark:hover:bg-zinc-900 sm:top-4 sm:right-4"
                >
                    <X className="h-5 w-5" />
                </button>

                <div className="space-y-5 text-center sm:space-y-6">
                    <div className="mx-auto flex h-16 w-16 float-duo items-center justify-center rounded-full bg-duo-yellow text-4xl shadow-md sm:h-20 sm:w-20 sm:text-5xl">
                        🦁
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-full bg-duo-red/10 px-4 py-2 text-xs font-extrabold tracking-wider text-duo-red uppercase">
                        <Lock className="h-4 w-4" />
                        Premium Game
                    </div>

                    <div>
                        <h3 className="text-xl font-extrabold tracking-tight text-duo-text sm:text-2xl dark:text-white">
                            Unlock {game.name}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-duo-textlight">
                            This is a demo payment flow. Pay{' '}
                            {formatCurrency(demoPrice)} to unlock premium access
                            and open all locked games.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-2xl border-2 border-duo-border bg-duo-surface p-3 sm:p-4">
                            <div className="text-[10px] font-extrabold tracking-widest text-duo-textlight uppercase sm:text-[11px]">
                                Plan
                            </div>
                            <div className="mt-1 flex items-center justify-center gap-1 text-base font-extrabold text-duo-text sm:text-lg dark:text-white">
                                <Star className="h-4 w-4 text-duo-yellow" />{' '}
                                Premium
                            </div>
                        </div>
                        <div className="rounded-2xl border-2 border-duo-border bg-duo-surface p-3 sm:p-4">
                            <div className="text-[10px] font-extrabold tracking-widest text-duo-textlight uppercase sm:text-[11px]">
                                Price
                            </div>
                            <div className="mt-1 text-base font-extrabold text-duo-green sm:text-lg">
                                {formatCurrency(demoPrice)}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-duo-outline inline-flex flex-1 items-center justify-center px-5 py-3 text-sm"
                        >
                            Not now
                        </button>
                        <button
                            type="button"
                            onClick={() => router.visit(payCreate.url())}
                            className="btn-duo-green inline-flex flex-1 items-center justify-center px-5 py-3 text-sm shadow-md glow-duo"
                        >
                            <Zap className="h-4 w-4" /> Unlock Now
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
