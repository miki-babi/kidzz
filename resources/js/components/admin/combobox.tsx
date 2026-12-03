import { useHttp } from '@inertiajs/react';
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * Async-search combobox for large relations (e.g. users) — replaces
 * Filament's searchable relationship Select without preloading everything.
 */

type SearchResponse<T> = {
    [key: string]: T[];
};

export function Combobox<T extends { id: number }>({
    onChange,
    searchUrl,
    responseKey,
    display,
    placeholder = 'Select…',
    initialSelection = null,
}: {
    onChange: (id: number | null) => void;
    searchUrl: string;
    responseKey: string;
    display: (item: T) => string;
    placeholder?: string;
    initialSelection?: T | null;
}) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState<T | null>(initialSelection);
    const [results, setResults] = useState<T[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const search = useHttp<Record<string, never>, SearchResponse<T>>({});

    useEffect(() => {
        function closeOnOutsideClick(event: MouseEvent) {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        }

        document.addEventListener('mousedown', closeOnOutsideClick);

        return () =>
            document.removeEventListener('mousedown', closeOnOutsideClick);
    }, []);

    useEffect(() => {
        if (!open) {
            return;
        }

        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(async () => {
            try {
                const response = await search.get(
                    `${searchUrl}?q=${encodeURIComponent(query)}`,
                );
                setResults(response[responseKey] ?? []);
            } catch {
                setResults([]);
            }
        }, 250);

        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [query, open, searchUrl]);

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                onClick={() => setOpen((previous) => !previous)}
                className={cn(
                    'flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 text-sm shadow-xs',
                    'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                )}
            >
                <span
                    className={cn(
                        'truncate',
                        !selected && 'text-muted-foreground',
                    )}
                >
                    {selected ? display(selected) : placeholder}
                </span>
                <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
            </button>

            {open && (
                <div className="absolute z-50 mt-1 w-full rounded-md border border-input bg-popover shadow-md">
                    <div className="border-b border-input/60 p-2">
                        <input
                            type="text"
                            autoFocus
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Type to search…"
                            className="h-8 w-full rounded-md border border-input bg-transparent px-2 text-sm focus-visible:outline-none"
                        />
                    </div>
                    <div className="max-h-56 overflow-y-auto p-1">
                        {search.processing && (
                            <div className="flex items-center gap-2 px-2 py-2 text-sm text-muted-foreground">
                                <Loader2 className="size-4 animate-spin" />
                                Searching…
                            </div>
                        )}
                        {!search.processing && results.length === 0 && (
                            <p className="px-2 py-2 text-sm text-muted-foreground">
                                No matches.
                            </p>
                        )}
                        {results.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                    setSelected(item);
                                    onChange(item.id);
                                    setOpen(false);
                                }}
                                className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent"
                            >
                                <Check
                                    className={cn(
                                        'size-4',
                                        selected?.id === item.id
                                            ? 'opacity-100'
                                            : 'opacity-0',
                                    )}
                                />
                                <span className="truncate">
                                    {display(item)}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
