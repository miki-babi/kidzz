import { Sparkles, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function PlayLearnSection() {
    const { t } = useTranslation();

    return (
        <section className="bg-white px-6 py-20 lg:px-8 dark:bg-zinc-950">
            <div className="mx-auto max-w-7xl">
                <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
                    <div className="relative">
                        <div className="absolute -top-6 -left-6 h-48 w-48 rounded-full bg-duo-yellow/20 blur-2xl" />
                        <div className="absolute right-6 -bottom-6 h-64 w-64 rounded-full bg-duo-green/10 blur-3xl" />

                        <div className="relative z-10 overflow-hidden p-0">
                            <div className="relative overflow-hidden">
                                <img
                                    src="/asset/game2.png"
                                    alt="Interactive learning game"
                                    className="h-auto w-full object-cover"
                                />
                                <div className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full bg-duo-yellow px-5 py-2 text-xs font-extrabold text-duo-text shadow-md">
                                    <Zap className="h-3.5 w-3.5" /> 150+
                                    Interactive Games
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6 text-left lg:pl-6">
                        <div className="inline-flex items-center gap-2 rounded-full bg-duo-green/10 px-4 py-2 text-xs font-extrabold tracking-wider text-duo-green uppercase">
                            <Sparkles className="h-4 w-4" />{' '}
                            {t('feature_comprehensive_tag')}
                        </div>

                        <h2 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-duo-text sm:text-5xl dark:text-white">
                            {t('feature_unlock_title')}
                        </h2>

                        <p className="text-lg leading-relaxed font-medium text-duo-textlight dark:text-zinc-400">
                            {t('feature_unlock_body')}
                        </p>

                        <div className="pt-2">
                            <a
                                href="#services"
                                className="btn-duo-red inline-flex items-center gap-2 px-8 py-3.5 text-base"
                            >
                                {t('learn_more')}
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export function SolutionsBannerSection() {
    const { t } = useTranslation();

    return (
        <section className="border-y border-duo-border bg-duo-bg py-16 dark:border-zinc-800/40 dark:bg-zinc-900/50">
            <div className="mx-auto max-w-4xl space-y-4 px-6 text-center lg:px-8">
                <div className="inline-flex items-center gap-2 rounded-full bg-duo-yellow px-6 py-2 text-sm font-extrabold text-duo-text">
                    ⭐ {t('comprehensive_solutions_heading')}
                </div>
                <p className="mx-auto max-w-xl text-lg leading-relaxed font-semibold text-duo-textlight dark:text-zinc-400">
                    {t('comprehensive_solutions_body')}
                </p>
            </div>
        </section>
    );
}
