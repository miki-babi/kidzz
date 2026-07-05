import { useTranslation } from 'react-i18next';

const newsItems = [
    {
        image: '/asset/autismday.png',
        alt: 'Autism Acceptance Month',
        accent: 'bg-duo-green',
        tagKey: 'news_tag_announcements',
        tagClass: 'bg-duo-green/10 text-duo-green',
        titleKey: 'news_1_title',
        hoverClass: 'group-hover:text-duo-green',
    },
    {
        image: '/asset/crownclub.png',
        alt: 'Crowen Club',
        accent: 'bg-duo-purple',
        tagKey: 'news_tag_community',
        tagClass: 'bg-duo-purple/10 text-duo-purple',
        titleKey: 'news_2_title',
        hoverClass: 'group-hover:text-duo-purple',
    },
    {
        image: '/asset/meet.png',
        alt: 'Understanding Chromosome 21',
        accent: 'bg-duo-yellow',
        tagKey: 'news_tag_insights',
        tagClass: 'bg-duo-yellow/20 text-duo-darkyellow',
        titleKey: 'news_3_title',
        hoverClass: 'group-hover:text-duo-orange',
    },
] as const;

export function NewsSection() {
    const { t } = useTranslation();

    return (
        <section className="border-t border-duo-border bg-duo-bg px-6 py-20 lg:px-8 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mx-auto max-w-7xl">
                <div className="mx-auto mb-16 max-w-3xl space-y-4 text-center">
                    <div className="inline-flex items-center gap-2 rounded-full bg-duo-blue/10 px-6 py-2 text-sm font-extrabold text-duo-blue">
                        📰 {t('news_heading')}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                    {newsItems.map((item) => (
                        <div
                            key={item.titleKey}
                            className="group cursor-pointer overflow-hidden card-duo p-0 transition-all duration-300 hover:shadow-lg"
                        >
                            <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-duo-surface">
                                <img
                                    src={item.image}
                                    alt={item.alt}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                                <div
                                    className={`absolute top-0 right-0 left-0 h-1.5 ${item.accent}`}
                                />
                            </div>
                            <div className="space-y-3 p-6 text-left">
                                <div
                                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[9px] font-extrabold tracking-wider uppercase ${item.tagClass}`}
                                >
                                    {t(item.tagKey)}
                                </div>
                                <h3
                                    className={`text-base leading-snug font-extrabold text-duo-text transition-colors dark:text-zinc-200 ${item.hoverClass}`}
                                >
                                    {t(item.titleKey)}
                                </h3>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
