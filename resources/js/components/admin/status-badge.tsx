import { statusMeta } from '@/components/admin/tokens';
import { cn } from '@/lib/utils';

/**
 * Semantic status pill: colored dot + soft tinted background.
 * Active = green, Draft = amber, Inactive = muted gray.
 */
export function StatusBadge({
    status,
    label,
    className,
}: {
    status: string | null;
    label: string | null;
    className?: string;
}) {
    const meta = statusMeta(status);

    return (
        <span
            className={cn(
                'inline-flex w-fit items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
                meta.badgeClasses,
                className,
            )}
        >
            <span
                className={cn('size-1.5 rounded-full', meta.dotClasses)}
                aria-hidden="true"
            />
            {label ?? 'Unknown'}
        </span>
    );
}
