import { Search, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export type FilterChip = {
    key: string;
    label: string;
    onRemove: () => void;
};

/**
 * Toolbar row above admin tables: search with a "/" keyboard shortcut,
 * filter controls, active filter chips and a clear-all action.
 */
export function FilterBar({
    searchValue,
    onSearchChange,
    searchPlaceholder = 'Search…',
    filters,
    toolbarEnd,
    chips = [],
    onClearAll,
    className,
}: {
    searchValue: string;
    onSearchChange: (value: string) => void;
    searchPlaceholder?: string;
    /** Filter controls (selects etc.) rendered next to the search input. */
    filters?: ReactNode;
    /** Right-aligned slot, e.g. the table/grid view toggle. */
    toolbarEnd?: ReactNode;
    chips?: FilterChip[];
    onClearAll?: () => void;
    className?: string;
}) {
    const searchRef = useRef<HTMLInputElement>(null);

    // "/" focuses search from anywhere, matching Linear/Stripe muscle memory.
    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) {
                return;
            }

            const target = event.target as HTMLElement | null;

            if (
                target &&
                (target.tagName === 'INPUT' ||
                    target.tagName === 'TEXTAREA' ||
                    target.tagName === 'SELECT' ||
                    target.isContentEditable)
            ) {
                return;
            }

            event.preventDefault();
            searchRef.current?.focus();
        }

        document.addEventListener('keydown', onKeyDown);

        return () => document.removeEventListener('keydown', onKeyDown);
    }, []);

    return (
        <div className={cn('space-y-2', className)}>
            <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-full max-w-xs">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        ref={searchRef}
                        value={searchValue}
                        onChange={(event) => onSearchChange(event.target.value)}
                        placeholder={searchPlaceholder}
                        aria-label="Search"
                        className="pr-14 pl-9"
                    />
                    <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1">
                        {searchValue !== '' && (
                            <button
                                type="button"
                                onClick={() => onSearchChange('')}
                                aria-label="Clear search"
                                className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                <X className="size-3.5" />
                            </button>
                        )}
                        <kbd className="pointer-events-none hidden h-5 min-w-5 items-center justify-center rounded border border-border bg-muted px-1 font-mono text-[10px] font-medium text-muted-foreground select-none sm:inline-flex">
                            /
                        </kbd>
                    </div>
                </div>
                {filters}
                {toolbarEnd && (
                    <div className="ml-auto flex items-center gap-2">
                        {toolbarEnd}
                    </div>
                )}
            </div>

            {chips.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                    {chips.map((chip) => (
                        <span
                            key={chip.key}
                            className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/50 py-0.5 pr-1 pl-2.5 text-xs font-medium text-foreground"
                        >
                            {chip.label}
                            <button
                                type="button"
                                onClick={chip.onRemove}
                                aria-label={`Remove filter ${chip.label}`}
                                className="rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                <X className="size-3" />
                            </button>
                        </span>
                    ))}
                    {onClearAll && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-xs text-muted-foreground"
                            onClick={onClearAll}
                        >
                            Clear all
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}
