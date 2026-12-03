import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Quiet summary stat card — intentionally light: soft border, no heavy
 * shadow, tabular numerals for scannable counts. Optionally clickable
 * (e.g. applies a filter).
 */
export function StatCard({
    label,
    value,
    detail,
    icon,
    onClick,
    active = false,
    className,
}: {
    label: string;
    value: ReactNode;
    detail?: ReactNode;
    icon?: ReactNode;
    onClick?: () => void;
    active?: boolean;
    className?: string;
}) {
    const content = (
        <>
            <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {label}
                </span>
                {icon}
            </div>
            <div className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
                {value}
            </div>
            {detail && (
                <div className="mt-0.5 text-xs text-muted-foreground">
                    {detail}
                </div>
            )}
        </>
    );

    const classes = cn(
        'rounded-xl border border-border bg-card px-4 py-3 text-left shadow-xs transition-colors',
        onClick &&
            'cursor-pointer hover:border-primary/40 hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        active && 'border-primary/50 ring-1 ring-primary/30',
        className,
    );

    if (onClick) {
        return (
            <button type="button" onClick={onClick} className={classes}>
                {content}
            </button>
        );
    }

    return <div className={classes}>{content}</div>;
}
