import { engineMeta } from '@/components/admin/tokens';
import { cn } from '@/lib/utils';

/**
 * Neutral outline chip for game engines — deliberately quieter than the
 * status pill, with a small per-engine colored icon for scannability.
 */
export function EngineBadge({
    engine,
    label,
    className,
}: {
    engine: string | null;
    label: string | null;
    className?: string;
}) {
    const meta = engineMeta(engine);
    const Icon = meta.icon;

    return (
        <span
            className={cn(
                'inline-flex w-fit items-center gap-1.5 rounded-md border border-border bg-background px-2 py-0.5 text-xs font-medium whitespace-nowrap text-muted-foreground',
                className,
            )}
        >
            <Icon className={cn('size-3.5', meta.iconClasses)} aria-hidden="true" />
            {label ?? '—'}
        </span>
    );
}
