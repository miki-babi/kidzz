import { Head, Link, setLayoutProps } from '@inertiajs/react';
import { Gamepad2, LayoutGrid, Plus, Table2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
    create as createGame,
    index as gamesIndex,
} from '@/actions/App/Http/Controllers/Admin/GameController';
import { DataTable } from '@/components/admin/data-table';
import { EngineBadge } from '@/components/admin/engine-badge';
import { FilterBar } from '@/components/admin/filter-bar';
import type { FilterChip } from '@/components/admin/filter-bar';
import { GameThumb } from '@/components/admin/game-thumb';
import { BulkActionBar } from '@/components/admin/games/bulk-action-bar';
import { GamesGrid } from '@/components/admin/games/games-grid';
import { RowActionsMenu } from '@/components/admin/games/row-actions-menu';
import { StatusToggle } from '@/components/admin/games/status-toggle';
import { StatCard } from '@/components/admin/stat-card';
import { StatusBadge } from '@/components/admin/status-badge';
import { TablePagination } from '@/components/admin/table-pagination';
import { engineMeta } from '@/components/admin/tokens';
import { useTableNavigation } from '@/components/admin/use-table-navigation';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { GameStatusValue, Paginated } from '@/types/admin';

type GameRow = {
    id: number;
    name: string;
    routePath: string;
    engine: string | null;
    engine_label: string | null;
    status: GameStatusValue | null;
    status_label: string | null;
    level: number | null;
    level_label: string | null;
    thumbnail: string | null;
};

type CatalogStats = {
    total: number;
    active: number;
    inactive: number;
    draft: number;
    by_engine: Record<string, number>;
};

type GamesIndexProps = {
    games: Paginated<GameRow>;
    query: {
        q?: string;
        engine?: string;
        status?: string;
        level?: string;
        per_page?: number;
        sort?: string;
        direction?: 'asc' | 'desc';
    };
    engines: { value: string; label: string }[];
    statuses: { value: string; label: string }[];
    levels: { value: number; label: string }[];
    stats: CatalogStats;
};

type ViewMode = 'table' | 'grid';

const VIEW_STORAGE_KEY = 'admin.games.view';
const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

function initialView(): ViewMode {
    if (typeof window === 'undefined') {
        return 'table';
    }

    return window.localStorage.getItem(VIEW_STORAGE_KEY) === 'grid'
        ? 'grid'
        : 'table';
}

export default function GamesIndex({
    games,
    query,
    engines,
    statuses,
    levels,
    stats,
}: GamesIndexProps) {
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [view, setView] = useState<ViewMode>(initialView);
    const [searchInput, setSearchInput] = useState(String(query.q ?? ''));

    const { navigate, loading, error, retry, queryRef } = useTableNavigation(
        gamesIndex.url(),
        query,
    );

    const searchInputRef = useRef(searchInput);
    searchInputRef.current = searchInput;
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const firstRender = useRef(true);

    // Debounced server-side search — shared by both views so the input
    // survives view switches. Reads the latest query through refs so a
    // pending search never re-applies cleared filters.
    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;

            return;
        }

        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(() => {
            if (searchInputRef.current !== (queryRef.current.q ?? '')) {
                navigate({ q: searchInputRef.current, page: undefined });
            }
        }, 300);

        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchInput]);

    setLayoutProps({
        breadcrumbs: [
            { title: 'Admin', href: gamesIndex.url() },
            { title: 'Games', href: gamesIndex.url() },
        ],
    });

    function changeView(next: ViewMode) {
        if (!next) {
            return;
        }

        setView(next);
        window.localStorage.setItem(VIEW_STORAGE_KEY, next);
    }

    function applyFilter(key: string, value: string | undefined) {
        navigate({ [key]: value, page: undefined });
    }

    function clearAllFilters() {
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        setSearchInput('');
        navigate({
            q: undefined,
            engine: undefined,
            status: undefined,
            level: undefined,
            page: undefined,
        });
    }

    const chips: FilterChip[] = [];

    if (query.engine) {
        const label =
            engines.find((engine) => engine.value === query.engine)?.label ??
            query.engine;
        chips.push({
            key: 'engine',
            label: `Engine: ${label}`,
            onRemove: () => applyFilter('engine', undefined),
        });
    }

    if (query.status) {
        const label =
            statuses.find((status) => status.value === query.status)?.label ??
            query.status;
        chips.push({
            key: 'status',
            label: `Status: ${label}`,
            onRemove: () => applyFilter('status', undefined),
        });
    }

    if (query.level) {
        chips.push({
            key: 'level',
            label: `Level ${query.level}`,
            onRemove: () => applyFilter('level', undefined),
        });
    }

    const hasActiveFilters =
        chips.length > 0 || String(query.q ?? '') !== '';

    const filterSelects = (
        <>
            <Select
                value={query.engine || 'all'}
                onValueChange={(value) =>
                    applyFilter('engine', value === 'all' ? undefined : value)
                }
            >
                <SelectTrigger
                    className="h-9 w-auto min-w-32"
                    aria-label="Filter by engine"
                >
                    <SelectValue placeholder="All engines" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All engines</SelectItem>
                    {engines.map((engine) => (
                        <SelectItem key={engine.value} value={engine.value}>
                            {engine.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select
                value={query.status || 'all'}
                onValueChange={(value) =>
                    applyFilter('status', value === 'all' ? undefined : value)
                }
            >
                <SelectTrigger
                    className="h-9 w-auto min-w-28"
                    aria-label="Filter by status"
                >
                    <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    {statuses.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                            {status.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select
                value={query.level || 'all'}
                onValueChange={(value) =>
                    applyFilter('level', value === 'all' ? undefined : value)
                }
            >
                <SelectTrigger
                    className="h-9 w-auto min-w-24"
                    aria-label="Filter by level"
                >
                    <SelectValue placeholder="All levels" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All levels</SelectItem>
                    {levels.map((level) => (
                        <SelectItem
                            key={level.value}
                            value={String(level.value)}
                        >
                            {level.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </>
    );

    const viewToggle = (
        <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            value={view}
            onValueChange={(value) => changeView(value as ViewMode)}
            aria-label="Switch view"
        >
            <ToggleGroupItem value="table" aria-label="Table view">
                <Table2 className="size-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="grid" aria-label="Grid view">
                <LayoutGrid className="size-4" />
            </ToggleGroupItem>
        </ToggleGroup>
    );

    const engineBreakdown = engines
        .filter((engine) => (stats.by_engine[engine.value] ?? 0) > 0)
        .map((engine) => {
            const meta = engineMeta(engine.value);
            const Icon = meta.icon;

            return (
                <button
                    key={engine.value}
                    type="button"
                    onClick={() => applyFilter('engine', engine.value)}
                    title={`Filter ${engine.label}`}
                    className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                    <Icon
                        className={`size-3.5 ${meta.iconClasses}`}
                        aria-hidden="true"
                    />
                    <span className="font-medium tabular-nums">
                        {stats.by_engine[engine.value] ?? 0}
                    </span>
                </button>
            );
        });

    return (
        <>
            <Head title="Games" />

            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">
                        Games
                    </h1>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                        Game catalog across all engines and platforms.
                    </p>
                </div>
                <Button asChild>
                    <Link href={createGame.url()}>
                        <Plus className="size-4" />
                        New game
                    </Link>
                </Button>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard
                    label="Total games"
                    value={stats.total}
                    icon={
                        <Gamepad2
                            className="size-4 text-muted-foreground"
                            aria-hidden="true"
                        />
                    }
                    detail={
                        stats.draft > 0
                            ? `${stats.draft} draft${stats.draft === 1 ? '' : 's'}`
                            : undefined
                    }
                    onClick={hasActiveFilters ? clearAllFilters : undefined}
                />
                <StatCard
                    label="Active"
                    value={stats.active}
                    icon={
                        <span
                            className="size-2 rounded-full bg-[var(--admin-status-active)]"
                            aria-hidden="true"
                        />
                    }
                    active={query.status === 'active'}
                    onClick={() =>
                        applyFilter(
                            'status',
                            query.status === 'active' ? undefined : 'active',
                        )
                    }
                />
                <StatCard
                    label="Inactive"
                    value={stats.inactive}
                    icon={
                        <span
                            className="size-2 rounded-full bg-[var(--admin-status-inactive)]"
                            aria-hidden="true"
                        />
                    }
                    active={query.status === 'inactive'}
                    onClick={() =>
                        applyFilter(
                            'status',
                            query.status === 'inactive'
                                ? undefined
                                : 'inactive',
                        )
                    }
                />
                <StatCard
                    label="By engine"
                    value={engineBreakdown.length}
                    detail={
                        <span className="flex flex-wrap items-center gap-x-1 gap-y-0.5 pt-0.5">
                            {engineBreakdown.length > 0
                                ? engineBreakdown
                                : 'No games yet'}
                        </span>
                    }
                    className="col-span-2 lg:col-span-1"
                />
            </div>

            {view === 'table' ? (
                <DataTable
                    pagination={games}
                    baseUrl={gamesIndex.url()}
                    query={query}
                    selectable
                    selectedIds={selectedIds}
                    onSelectionChange={setSelectedIds}
                    searchPlaceholder="Search games…"
                    searchValue={searchInput}
                    onSearchValueChange={setSearchInput}
                    toolbar={filterSelects}
                    toolbarEnd={viewToggle}
                    activeFilters={chips}
                    onClearAllFilters={
                        hasActiveFilters ? clearAllFilters : undefined
                    }
                    pageSizeOptions={PAGE_SIZE_OPTIONS}
                    emptyMessage={
                        hasActiveFilters
                            ? 'No games match the current filters.'
                            : 'No games yet — create the first one.'
                    }
                    columns={[
                        {
                            key: 'name',
                            label: 'Game',
                            sortable: true,
                            render: (row) => (
                                <div className="flex min-w-0 items-center gap-3">
                                    <GameThumb
                                        src={row.thumbnail}
                                        name={row.name}
                                        engine={row.engine}
                                    />
                                    <div className="min-w-0">
                                        <div className="truncate font-semibold">
                                            {row.name}
                                        </div>
                                        <div className="hidden truncate font-mono text-xs text-muted-foreground md:block">
                                            {row.routePath}
                                        </div>
                                    </div>
                                </div>
                            ),
                        },
                        {
                            key: 'engine',
                            label: 'Engine',
                            sortable: true,
                            className: 'hidden md:table-cell',
                            render: (row) => (
                                <EngineBadge
                                    engine={row.engine}
                                    label={row.engine_label}
                                />
                            ),
                        },
                        {
                            key: 'status',
                            label: 'Status',
                            sortable: true,
                            render: (row) => (
                                <div className="flex items-center gap-2.5">
                                    <StatusBadge
                                        status={row.status}
                                        label={row.status_label}
                                    />
                                    <StatusToggle
                                        id={row.id}
                                        name={row.name}
                                        status={row.status}
                                    />
                                </div>
                            ),
                        },
                        {
                            key: 'level',
                            label: 'Level',
                            sortable: true,
                            className: 'hidden lg:table-cell',
                            render: (row) =>
                                row.level !== null ? (
                                    <span className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-xs font-semibold text-muted-foreground tabular-nums">
                                        L{row.level}
                                    </span>
                                ) : (
                                    '—'
                                ),
                        },
                        {
                            key: 'actions',
                            label: '',
                            stickyEnd: true,
                            className: 'w-28 text-right',
                            render: (row) => <RowActionsMenu row={row} />,
                        },
                    ]}
                />
            ) : (
                <div className="space-y-3">
                    <FilterBar
                        searchValue={searchInput}
                        onSearchChange={setSearchInput}
                        searchPlaceholder="Search games…"
                        filters={filterSelects}
                        toolbarEnd={viewToggle}
                        chips={chips}
                        onClearAll={
                            hasActiveFilters ? clearAllFilters : undefined
                        }
                    />
                    <GamesGrid
                        games={games.data}
                        loading={loading}
                        error={error}
                        onRetry={retry}
                        selectable
                        selectedIds={selectedIds}
                        onSelectionChange={setSelectedIds}
                        emptyMessage={
                            hasActiveFilters
                                ? 'No games match the current filters.'
                                : 'No games yet — create the first one.'
                        }
                        onClearFilters={
                            hasActiveFilters ? clearAllFilters : undefined
                        }
                    />
                    <TablePagination
                        pagination={games}
                        onNavigate={(params) => navigate(params)}
                        pageSize={
                            typeof query.per_page === 'number'
                                ? query.per_page
                                : Number(query.per_page) || undefined
                        }
                        pageSizeOptions={PAGE_SIZE_OPTIONS}
                    />
                </div>
            )}

            <BulkActionBar
                selectedIds={selectedIds}
                onClear={() => setSelectedIds([])}
            />
        </>
    );
}
