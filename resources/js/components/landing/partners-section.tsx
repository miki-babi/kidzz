import { useTranslation } from 'react-i18next';
import LogoLoop from '@/components/logo-loop';
import { partnerLogos } from '@/components/landing/partner-logos';

export function PartnersSection() {
    const { t } = useTranslation();

    return (
        <section className="bg-white py-12 dark:bg-zinc-950">
            <div className="mx-auto max-w-7xl px-6 text-center lg:px-8">
                <h2 className="mb-8 text-xs font-extrabold tracking-[0.2em] text-duo-textlight uppercase md:text-sm dark:text-zinc-500">
                    {t('partners_heading')}
                </h2>

                <div className="flex items-center justify-items-center gap-8 opacity-85 transition-opacity hover:opacity-100 md:gap-12">
                    <LogoLoop
                        logos={partnerLogos}
                        speed={100}
                        direction="left"
                        logoHeight={50}
                        gap={60}
                        hoverSpeed={0}
                        scaleOnHover
                        fadeOut
                        fadeOutColor="#ffffff"
                        ariaLabel="Technology partners"
                    />
                </div>
            </div>
        </section>
    );
}
