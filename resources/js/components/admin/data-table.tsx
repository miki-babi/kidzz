import { router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types/admin';

/**
 * Server-driven data table: search / sort / pagination all round-trip
 * through the query string so list state is bookmarkable and survives
 * Inertia visits. Replaces Filament's table builder.
 */

export type DataTableColumn<T> = {
    key: string;
    label: string;
    sortable?: boolean;
    className?: string;
    render?: (row: T) => ReactNode;
};

export type DataTableQuery = {
    q?: string;
    sort?: string;
    direction?: 'asc' | 'desc';
    page?: number;
    [key: string]: unknown;
};

export function DataTable<T extends { id: number }>({
    columns,
    pagination,
    baseUrl,
    query,
    selectable = false,
    selectedIds = [],
    onSelectionChange,
    searchPlaceholder = 'Search…',
    toolbar,
    emptyMessage = 'Nothing here yet.',
}: {
    columns: DataTableColumn<T>[];
    pagination: Paginated<T>;
    baseUrl: string;
    query: DataTableQuery;
    selectable?: boolean;
    selectedIds?: number[];
    onSelectionChange?: (ids: number[]) => void;
    searchPlaceholder?: string;
    toolbar?: ReactNode;
    emptyMessage?: string;
}) {
    const [searchInput, setSearchInput] = useState(String(query.q ?? ''));
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const firstRender = useRef(true);

    function navigate(params: DataTableQuery) {
        const merged: DataTableQuery = { ...query, ...params };

        for (const key of Object.keys(merged)) {
            if (
                merged[key] === undefined ||
                merged[key] === null ||
                merged[key] === ''
            ) {
                delete merged[key];
            }
        }

        router.get(baseUrl, merged as Record<string, string | number>, {
            preserveState: true,
            preserveScroll: true,
        });
    }

    // Debounced server-side search.
    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;

            return;
        }

        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(() => {
            if (searchInput !== (query.q ?? '')) {
                navigate({ q: searchInput, page: undefined });
            }
        }, 300);

        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchInput]);

    function toggleSort(column: string) {
        if (query.sort === column) {
            navigate({
                direction: query.direction === 'asc' ? 'desc' : 'asc',
                page: undefined,
            });
        } else {
            navigate({ sort: column, direction: 'asc', page: undefined });
        }
    }

    const allSelected =
        pagination.data.length > 0 &&
        pagination.data.every((row) => selectedIds.includes(row.id));

    function toggleAll() {
        if (!onSelectionChange) {
            return;
        }

        if (allSelected) {
            onSelectionChange([]);
        } else {
            onSelectionChange(pagination.data.map((row) => row.id));
        }
    }

    function toggleOne(id: number) {
        if (!onSelectionChange) {
            return;
        }

        if (selectedIds.includes(id)) {
            onSelectionChange(selectedIds.filter((entry) => entry !== id));
        } else {
            onSelectionChange([...selectedIds, id]);
        }
    }

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-full max-w-xs">
                    <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                    <Input
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                        placeholder={searchPlaceholder}
                        className="pl-8"
                    />
                </div>
                {toolbar}
            </div>

            <div className="overflow-x-auto rounded-lg border border-input">
                <table className="min-w-full divide-y divide-input text-sm">
                    <thead className="bg-muted/40">
                        <tr>
                            {selectable && (
                                <th className="w-10 px-3 py-2">
                                    <Checkbox
                                        checked={allSelected}
                                        onCheckedChange={toggleAll}
                                        aria-label="Select all"
                                    />
                                </th>
                            )}
                            {columns.map((column) => (
                                <th
                                    key={column.key}
                                    className={cn(
                                        'px-3 py-2 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase',
                                        column.className,
                                    )}
                                >
                                    {column.sortable ? (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                toggleSort(column.key)
                                            }
                                            className="inline-flex items-center gap-1 hover:text-foreground"
                                        >
                                            {column.label}
                                            {query.sort === column.key ? (
                                                query.direction === 'desc' ? (
                                                    <ArrowDown className="size-3" />
                                                ) : (
                                                    <ArrowUp className="size-3" />
                                                )
                                            ) : (
                                                <ArrowUpDown className="size-3 opacity-40" />
                                            )}
                                        </button>
                                    ) : (
                                        column.label
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-input/60">
                        {pagination.data.length === 0 && (
                            <tr>
                                <td
                                    colSpan={
                                        columns.length + (selectable ? 1 : 0)
                                    }
                                    className="px-3 py-8 text-center text-muted-foreground"
                                >
                                    {emptyMessage}
                                </td>
                            </tr>
                        )}
                        {pagination.data.map((row) => (
                            <tr key={row.id} className="hover:bg-muted/30">
                                {selectable && (
                                    <td className="px-3 py-2">
                                        <Checkbox
                                            checked={selectedIds.includes(
                                                row.id,
                                            )}
                                            onCheckedChange={() =>
                                                toggleOne(row.id)
                                            }
                                            aria-label={`Select row ${row.id}`}
                                        />
                                    </td>
                                )}
                                {columns.map((column) => (
                                    <td
                                        key={column.key}
                                        className={cn(
                                            'px-3 py-2',
                                            column.className,
                                        )}
                                    >
                                        {column.render
                                            ? column.render(row)
                                            : String(
                                                  (
                                                      row as Record<
                                                          string,
                                                          unknown
                                                      >
                                                  )[column.key] ?? '',
                                              )}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {pagination.last_page > 1 && (
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>
                        Page {pagination.current_page} of {pagination.last_page}{' '}
                        — {pagination.total} total
                    </span>
                    <div className="flex gap-1">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={pagination.current_page <= 1}
                            onClick={() =>
                                navigate({
                                    page: pagination.current_page - 1,
                                })
                            }
                        >
                            Previous
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={
                                pagination.current_page >= pagination.last_page
                            }
                            onClick={() =>
                                navigate({
                                    page: pagination.current_page + 1,
                                })
                            }
                        >
                            Next
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
