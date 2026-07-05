import { Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const testimonials = [
    {
        quoteKey: 'testimonial_1',
        authorKey: 'testimonial_1_author',
        roleKey: 'testimonial_1_role',
        avatar: '👨',
        avatarBg: 'bg-duo-yellow',
    },
    {
        quoteKey: 'testimonial_2',
        authorKey: 'testimonial_2_author',
        roleKey: 'testimonial_2_role',
        avatar: '👩',
        avatarBg: 'bg-duo-blue',
    },
    {
        quoteKey: 'testimonial_3',
        authorKey: 'testimonial_3_author',
        roleKey: 'testimonial_3_role',
        avatar: '👨',
        avatarBg: 'bg-duo-purple',
    },
] as const;

export function TestimonialsSection() {
    const { t } = useTranslation();

    return (
        <section
            id="community"
            className="border-t border-duo-border bg-white px-6 py-20 lg:px-8 dark:border-zinc-800 dark:bg-zinc-950"
        >
            <div className="mx-auto max-w-7xl">
                <div className="mx-auto mb-16 max-w-3xl space-y-4 text-center">
                    <div className="inline-flex items-center gap-2 rounded-full bg-duo-lightred px-6 py-2 text-sm font-extrabold text-duo-red">
                        ❤️ {t('testimonials_heading')}{' '}
                        <Heart className="inline-block h-4 w-4 fill-current" />{' '}
                        {t('testimonials_love')}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                    {testimonials.map((item) => (
                        <div
                            key={item.quoteKey}
                            className="speech-bubble border-2 border-duo-border bg-duo-surface p-6 text-left dark:border-zinc-800 dark:bg-zinc-900"
                        >
                            <p className="mb-6 text-sm leading-relaxed font-semibold text-duo-text dark:text-zinc-300">
                                "{t(item.quoteKey)}"
                            </p>
                            <div className="flex items-center gap-3">
                                <div
                                    className={`flex h-10 w-10 items-center justify-center rounded-full text-lg shadow-sm ${item.avatarBg}`}
                                >
                                    {item.avatar}
                                </div>
                                <div>
                                    <h4 className="text-sm font-extrabold text-duo-text dark:text-zinc-200">
                                        {t(item.authorKey)}
                                    </h4>
                                    <span className="text-[10px] font-bold tracking-wider text-duo-textlight uppercase">
                                        {t(item.roleKey)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
