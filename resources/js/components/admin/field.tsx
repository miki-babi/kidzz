import type { ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

/**
 * Label + control + helper/error wrapper — keeps admin forms compact.
 * `error` accepts the dot-notated inertia error string for the control.
 */
export function Field({
    label,
    error,
    helperText,
    children,
    className,
    htmlFor,
    spanFull = false,
}: {
    label: string;
    error?: string;
    helperText?: string;
    children: ReactNode;
    className?: string;
    htmlFor?: string;
    spanFull?: boolean;
}) {
    return (
        <div
            className={cn(
                'grid gap-1.5',
                spanFull && 'col-span-full',
                className,
            )}
        >
            <Label htmlFor={htmlFor}>{label}</Label>
            {children}
            {helperText && !error && (
                <p className="text-xs text-muted-foreground">{helperText}</p>
            )}
            <InputError message={error} />
        </div>
    );
}
