import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type SettingsSectionCardProps = {
    icon: LucideIcon;
    title: string;
    description: string;
    accentClassName?: string;
    children: ReactNode;
};

export function SettingsSectionCard({
    icon: Icon,
    title,
    description,
    accentClassName = 'bg-[#E8F4FD] text-duo-blue',
    children,
}: SettingsSectionCardProps) {
    return (
        <section className="space-y-5 rounded-2xl border-2 border-duo-border bg-white p-6 shadow-[0_4px_0_var(--color-duo-shadow)]">
            <div className="flex items-start gap-3">
                <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${accentClassName}`}
                >
                    <Icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                    <h2 className="text-xl font-black text-duo-text">
                        {title}
                    </h2>
                    <p className="mt-0.5 text-sm font-bold text-duo-textlight">
                        {description}
                    </p>
                </div>
            </div>

            {children}
        </section>
    );
}
