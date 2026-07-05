import { Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function AnywhereLearningSection() {
    const { t } = useTranslation();

    return (
        <section className="border-t border-duo-border bg-duo-bg px-6 py-20 lg:px-8 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mx-auto max-w-7xl">
                <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
                    <div className="relative flex flex-col items-center justify-center gap-6 sm:flex-row lg:col-span-7 lg:pr-6">
                        <div className="absolute top-0 -left-4 z-20 hidden sm:block">
                            <img
                                src="/asset/maskot/maskot_head.png"
                                alt="Mascot"
                                className="float-duo flex h-16 w-16 items-center justify-center"
                            />
                        </div>

                        <div className="relative h-[380px] w-56 shrink-0 -rotate-6 transform overflow-hidden rounded-[2rem] border-[6px] border-duo-text bg-duo-text shadow-xl transition-transform duration-500 hover:rotate-0 dark:border-zinc-700">
                            <div className="absolute top-0 left-1/2 z-30 h-4 w-24 -translate-x-1/2 rounded-b-xl bg-duo-text" />
                            <div className="flex h-full w-full flex-col justify-between bg-white p-4 pt-6">
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="rounded-full bg-duo-green/10 px-2 py-0.5 text-[8px] font-black text-duo-green">
                                            Level 3
                                        </span>
                                        <span className="text-[8px] font-bold">
                                            ⭐ 45
                                        </span>
                                    </div>
                                    <div className="rounded-2xl bg-duo-yellow/10 p-3 text-center">
                                        <span className="text-2xl">🍎</span>
                                        <p className="mt-1 text-[8px] font-bold text-duo-text">
                                            Find the apple!
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-3 gap-1.5">
                                        {['🍎', '🍊', '🍇'].map((fruit, i) => (
                                            <div
                                                key={i}
                                                className="flex aspect-square items-center justify-center rounded-xl bg-duo-surface text-xl"
                                            >
                                                {fruit}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="text-center">
                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-duo-border">
                                        <div className="h-full w-[60%] rounded-full bg-duo-green" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="relative h-48 w-72 shrink-0 rotate-3 transform overflow-hidden rounded-[1.5rem] border-[6px] border-duo-text bg-duo-text shadow-xl transition-transform duration-500 hover:rotate-0 dark:border-zinc-700">
                            <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-duo-green to-duo-darkgreen p-4">
                                <div className="flex items-center justify-between">
                                    <span className="rounded-full bg-white/20 px-2 py-1 text-[8px] font-black text-white backdrop-blur-sm">
                                        ⭐ 1,240 XP
                                    </span>
                                    <span className="rounded-full bg-white/20 px-2 py-1 text-[8px] font-black text-white backdrop-blur-sm">
                                        🔥 7 days
                                    </span>
                                </div>
                                <div className="text-center">
                                    <img
                                        src="/asset/game3.png"
                                        alt="Tablet game"
                                        className="h-auto w-full rounded-xl shadow-md"
                                    />
                                    <p className="mt-1 text-sm font-extrabold text-white">
                                        Keep going!
                                    </p>
                                </div>
                                <div className="rounded-full bg-white/20 px-3 py-1.5 text-center backdrop-blur-sm">
                                    <span className="text-[9px] font-bold text-white">
                                        Lesson 5 of 8
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6 text-left lg:col-span-5">
                        <div className="inline-flex items-center gap-2 rounded-full bg-duo-purple/10 px-4 py-2 text-xs font-extrabold tracking-wider text-duo-purple uppercase">
                            <Phone className="h-4 w-4" /> {t('mobile_tablet_tag')}
                        </div>

                        <h2 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-duo-text sm:text-5xl dark:text-white">
                            {t('feature_parental_title')}
                        </h2>

                        <p className="text-lg leading-relaxed font-medium text-duo-textlight dark:text-zinc-400">
                            {t('feature_parental_body')}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
