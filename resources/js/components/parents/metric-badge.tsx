import type { LucideIcon } from 'lucide-react';

interface MetricBadgeProps {
    icon: LucideIcon;
    value: number | string;
    label: string;
    bgClassName: string;
    iconClassName: string;
    suffix?: string;
}

export function MetricBadge({
    icon: Icon,
    value,
    label,
    bgClassName,
    iconClassName,
    suffix,
}: MetricBadgeProps) {
    return (
        <div className="flex items-center gap-4 rounded-2xl border-2 border-duo-border bg-white p-4 shadow-[0_4px_0_var(--color-duo-shadow)] transition-all sm:flex-col sm:items-center sm:gap-3 sm:p-5 lg:flex-row lg:items-center lg:gap-4 lg:p-5">
            <div
                className={`flex size-14 shrink-0 items-center justify-center rounded-2xl border-2 border-duo-border shadow-[0_3px_0_var(--color-duo-shadow)] sm:size-16 ${bgClassName}`}
            >
                <Icon
                    className={`size-7 sm:size-8 ${iconClassName}`}
                    strokeWidth={2.5}
                />
            </div>
            <div className="min-w-0 sm:text-center lg:text-left">
                <span className="block text-3xl font-black tracking-tight text-duo-text lg:text-4xl">
                    {value}
                    {suffix ?? ''}
                </span>
                <span className="mt-0.5 block text-[11px] font-black tracking-widest text-duo-textlight uppercase">
                    {label}
                </span>
            </div>
        </div>
    );
}
