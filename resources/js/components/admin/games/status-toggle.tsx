import { router } from '@inertiajs/react';
import { useState } from 'react';
import { bulk as bulkAction } from '@/actions/App/Http/Controllers/Admin/GameController';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

/**
 * Inline activate/deactivate switch — reuses the existing bulk endpoint
 * with a single id, so admins can flip a game live without opening the
 * editor. Implemented as a dependency-free `role="switch"` button.
 */
export function StatusToggle({
    id,
    name,
    status,
}: {
    id: number;
    name: string;
    status: string | null;
}) {
    const [processing, setProcessing] = useState(false);
    const active = status === 'active';

    function toggle() {
        if (processing) {
            return;
        }

        setProcessing(true);
        router.post(
            bulkAction.url(),
            { action: active ? 'deactivate' : 'activate', ids: [id] },
            {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
            },
        );
    }

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <button
                    type="button"
                    role="switch"
                    aria-checked={active}
                    aria-label={`${active ? 'Deactivate' : 'Activate'} ${name}`}
                    disabled={processing}
                    onClick={toggle}
                    className={cn(
                        'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
                        active
                            ? 'bg-[var(--admin-status-active)]'
                            : 'bg-zinc-300 dark:bg-zinc-600',
                    )}
                >
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none block size-4 rounded-full bg-white shadow-sm ring-0 transition-transform',
                            active ? 'translate-x-4' : 'translate-x-0.5',
                        )}
                    />
                </button>
            </TooltipTrigger>
            <TooltipContent>
                {active ? 'Active — click to deactivate' : 'Click to activate'}
            </TooltipContent>
        </Tooltip>
    );
}
