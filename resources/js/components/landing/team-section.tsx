import { Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function TeamSection() {
    const { t } = useTranslation();

    return (
        <section
            id="about"
            className="bg-white px-6 py-20 lg:px-8 dark:bg-zinc-950"
        >
            <div className="mx-auto max-w-7xl">
                <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
                    <div className="space-y-6 text-left lg:col-span-5">
                        <div className="inline-flex items-center gap-2 rounded-full bg-duo-green/10 px-4 py-2 text-xs font-extrabold tracking-wider text-duo-green uppercase">
                            <Users className="h-4 w-4" /> {t('team_heading')}
                        </div>

                        <h2 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-duo-text sm:text-5xl dark:text-white">
                            {t('team_heading')}
                        </h2>

                        <p className="text-lg leading-relaxed font-medium text-duo-textlight dark:text-zinc-400">
                            {t('team_body')}
                        </p>

                        <div className="pt-2">
                            <a
                                href="#about"
                                className="btn-duo-outline inline-flex items-center gap-2 px-8 py-3.5 text-base"
                            >
                                {t('team_cta')}
                            </a>
                        </div>
                    </div>

                    <div className="lg:col-span-7">
                        <div className="flex flex-wrap justify-center gap-4">
                            <img
                                src="/asset/team.png"
                                alt="Team"
                                className="h-auto w-full rounded-lg shadow-md"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
