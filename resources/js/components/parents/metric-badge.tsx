import type { LucideIcon } from 'lucide-react';

interface MetricBadgeProps {
    icon: LucideIcon;
    value: number | string;
    label: string;
    bgColor: string;
    iconColor: string;
    suffix?: string;
}

export function MetricBadge({
    icon: Icon,
    value,
    label,
    bgColor,
    iconColor,
    suffix,
}: MetricBadgeProps) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-duo-border bg-white p-5 shadow-[0_4px_0_var(--color-duo-shadow)] transition-all active:translate-y-0.5">
            <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-duo-border shadow-[0_3px_0_var(--color-duo-shadow)]"
                style={{ backgroundColor: bgColor }}
            >
                <Icon
                    className="h-8 w-8"
                    style={{ color: iconColor }}
                    strokeWidth={2.5}
                />
            </div>
            <div className="text-center">
                <span className="block text-3xl font-black text-duo-text">
                    {value}
                    {suffix ?? ''}
                </span>
                <span className="block text-[11px] font-black tracking-widest text-duo-textlight uppercase">
                    {label}
                </span>
            </div>
        </div>
    );
}
