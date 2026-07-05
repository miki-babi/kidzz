import i18n from 'i18next';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
    className?: string;
    variant?: 'overlay' | 'light';
}

export default function LanguageSwitcher({
    className = '',
    variant = 'overlay',
}: LanguageSwitcherProps) {
    const { i18n: i18nInstance } = useTranslation();
    const currentLanguage = i18nInstance.language;

    return (
        <div
            className={cn(
                'flex items-center gap-1 rounded-full border p-1',
                variant === 'overlay' &&
                    'border-white/20 bg-white/10 backdrop-blur-sm',
                variant === 'light' &&
                    'border-neutral-200 bg-neutral-100 dark:border-zinc-700 dark:bg-zinc-800',
                className,
            )}
        >
            <button
                onClick={() => i18n.changeLanguage('en')}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all duration-200 ${
                    currentLanguage === 'en'
                        ? 'bg-white text-neutral-900 shadow-sm'
                        : 'text-current opacity-70 hover:opacity-100'
                }`}
            >
                EN
            </button>
            <button
                onClick={() => i18n.changeLanguage('am')}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all duration-200 ${
                    currentLanguage === 'am'
                        ? 'bg-white text-neutral-900 shadow-sm'
                        : 'text-current opacity-70 hover:opacity-100'
                }`}
            >
                አማ
            </button>
        </div>
    );
}
