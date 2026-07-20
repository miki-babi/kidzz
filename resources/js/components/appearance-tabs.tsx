import type { LucideIcon } from 'lucide-react';
import { Monitor, Moon, Sun } from 'lucide-react';
import type { HTMLAttributes } from 'react';
import type { Appearance } from '@/hooks/use-appearance';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

export default function AppearanceToggleTab({
    className = '',
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();

    const tabs: { value: Appearance; icon: LucideIcon; label: string }[] = [
        { value: 'light', icon: Sun, label: 'Light' },
        { value: 'dark', icon: Moon, label: 'Dark' },
        { value: 'system', icon: Monitor, label: 'System' },
    ];

    return (
        <div
            className={cn(
                'flex flex-wrap gap-2',
                className,
            )}
            {...props}
        >
            {tabs.map(({ value, icon: Icon, label }) => (
                <button
                    key={value}
                    type="button"
                    onClick={() => updateAppearance(value)}
                    className={cn(
                        'inline-flex items-center gap-2 rounded-xl border-2 px-4 py-2 text-sm font-black transition-all active:translate-y-0.5',
                        appearance === value
                            ? 'border-duo-darkblue bg-duo-blue text-white shadow-[0_3px_0_var(--color-duo-darkblue)] hover:translate-y-px hover:shadow-[0_2px_0_var(--color-duo-darkblue)]'
                            : 'border-duo-border bg-white text-duo-textlight shadow-[0_2px_0_var(--color-duo-shadow)] hover:translate-y-px hover:bg-duo-surface hover:text-duo-text hover:shadow-[0_1px_0_var(--color-duo-shadow)]',
                    )}
                >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                </button>
            ))}
        </div>
    );
}
