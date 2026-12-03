import { ArrowDown, ArrowUp, ArrowUpDown, Inbox, TriangleAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { FilterBar } from '@/components/admin/filter-bar';
import type { FilterChip } from '@/components/admin/filter-bar';
import { TablePagination } from '@/components/admin/table-pagination';
import { useTableNavigation } from '@/components/admin/use-table-navigation';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types/admin';

/**
 * Server-driven data table: search / sort / pagination all round-trip
 * through the query string so list state is bookmarkable and survives
 * Inertia visits. Replaces Filament's table builder.
 *
 * The table scrolls inside its own container, which enables a sticky
 * header row and — for columns marked `stickyEnd` — a sticky action
 * column that stays visible while scrolling horizontally.
 */

export type DataTableColumn<T> = {
    key: string;
    label: string;
    sortable?: boolean;
    className?: string;
    /** Pin the column to the right edge (for row actions). */
    stickyEnd?: boolean;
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
    toolbarEnd,
    activeFilters,
    onClearAllFilters,
    pageSizeOptions,
    searchValue,
    onSearchValueChange,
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
    toolbarEnd?: ReactNode;
    activeFilters?: FilterChip[];
    onClearAllFilters?: () => void;
    /** Enables the rows-per-page selector. Backend must accept `per_page`. */
    pageSizeOptions?: number[];
    /**
     * Controlled search input. When provided, the debounced navigation is
     * the owner's responsibility — pass the same value to sibling views
     * (e.g. a grid view) so the input survives view switches.
     */
    searchValue?: string;
    onSearchValueChange?: (value: string) => void;
    emptyMessage?: string;
}) {
    const isSearchControlled = searchValue !== undefined;
    const [internalSearch, setInternalSearch] = useState(
        String(query.q ?? ''),
    );
    const searchInput = isSearchControlled ? searchValue : internalSearch;

    function setSearchInput(value: string) {
        if (isSearchControlled) {
            onSearchValueChange?.(value);
        } else {
            setInternalSearch(value);
        }
    }

    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const firstRender = useRef(true);

    const { navigate, loading, error, retry } = useTableNavigation(
        baseUrl,
        query,
    );

    // Debounced server-side search. In controlled mode the owner debounces.
    useEffect(() => {
        if (isSearchControlled) {
            return;
        }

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

    const columnCount = columns.length + (selectable ? 1 : 0);
    const skeletonRowCount = Math.max(pagination.data.length, 5);

    return (
        <div className="space-y-3">
            <FilterBar
                searchValue={searchInput}
                onSearchChange={setSearchInput}
                searchPlaceholder={searchPlaceholder}
                filters={toolbar}
                toolbarEnd={toolbarEnd}
                chips={activeFilters}
                onClearAll={onClearAllFilters}
            />

            <div className="overflow-auto rounded-xl border border-border bg-card shadow-xs max-h-[calc(100dvh-16rem)] min-h-80">
                <table className="min-w-full divide-y divide-border text-sm">
                    <thead>
                        <tr>
                            {selectable && (
                                <th className="sticky top-0 z-10 w-10 bg-muted px-3 py-2.5">
                                    <Checkbox
                                        checked={allSelected}
                                        onCheckedChange={toggleAll}
                                        aria-label="Select all rows"
                                    />
                                </th>
                            )}
                            {columns.map((column) => (
                                <th
                                    key={column.key}
                                    scope="col"
                                    className={cn(
                                        'sticky top-0 z-10 bg-muted px-3 py-2.5 text-left text-xs font-semibold tracking-wide whitespace-nowrap text-muted-foreground uppercase',
                                        column.stickyEnd &&
                                            'right-0 z-20 shadow-[inset_1px_0_0_var(--border)]',
                                        column.className,
                                    )}
                                >
                                    {column.sortable ? (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                toggleSort(column.key)
                                            }
                                            className="inline-flex items-center gap-1 rounded-xs hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                            aria-label={`Sort by ${column.label}`}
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
                    <tbody className="divide-y divide-border/60 bg-card">
                        {loading ? (
                            Array.from({ length: skeletonRowCount }).map(
                                (_, rowIndex) => (
                                    <tr
                                        key={`skeleton-${rowIndex}`}
                                        className="h-16"
                                    >
                                        {selectable && (
                                            <td className="px-3 py-3">
                                                <Skeleton className="size-4 rounded-sm" />
                                            </td>
                                        )}
                                        {columns.map((column) => (
                                            <td
                                                key={column.key}
                                                className="px-3 py-3"
                                            >
                                                <Skeleton
                                                    className="h-4"
                                                    style={{
                                                        width: `${45 + ((rowIndex * 13 + column.key.length * 7) % 40)}%`,
                                                    }}
                                                />
                                            </td>
                                        ))}
                                    </tr>
                                ),
                            )
                        ) : error ? (
                            <tr>
                                <td
                                    colSpan={columnCount}
                                    className="px-3 py-12"
                                >
                                    <div className="flex flex-col items-center gap-3 text-center">
                                        <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10">
                                            <TriangleAlert className="size-5 text-destructive" />
                                        </div>
                                        <div>
                                            <p className="font-medium">
                                                Something went wrong
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {error}
                                            </p>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={retry}
                                        >
                                            Try again
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ) : pagination.data.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={columnCount}
                                    className="px-3 py-12"
                                >
                                    <div className="flex flex-col items-center gap-3 text-center">
                                        <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                                            <Inbox className="size-5 text-muted-foreground" />
                                        </div>
                                        <div>
                                            <p className="font-medium">
                                                No results
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {emptyMessage}
                                            </p>
                                        </div>
                                        {onClearAllFilters &&
                                            activeFilters &&
                                            activeFilters.length > 0 && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={onClearAllFilters}
                                                >
                                                    Clear filters
                                                </Button>
                                            )}
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            pagination.data.map((row) => (
                                <tr
                                    key={row.id}
                                    className="group/row transition-colors hover:bg-muted"
                                >
                                    {selectable && (
                                        <td className="px-3 py-3">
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
                                                'px-3 py-3',
                                                column.stickyEnd &&
                                                    'sticky right-0 z-[1] bg-card shadow-[-8px_0_12px_-8px_rgb(0_0_0/0.08)] group-hover/row:bg-muted dark:shadow-[-8px_0_12px_-8px_rgb(0_0_0/0.4)]',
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
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <TablePagination
                pagination={pagination}
                onNavigate={(params) => navigate(params)}
                pageSize={
                    typeof query.per_page === 'number'
                        ? query.per_page
                        : Number(query.per_page) || undefined
                }
                pageSizeOptions={pageSizeOptions}
            />
        </div>
    );
}
