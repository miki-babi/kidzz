import { Head, Link, router, setLayoutProps } from '@inertiajs/react';
import {
    Brush,
    CheckCircle2,
    Pencil,
    PenSquare,
    Plus,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import {
    bulk as bulkAction,
    create as createGame,
    destroy as destroyGame,
    edit as editGame,
    index as gamesIndex,
} from '@/actions/App/Http/Controllers/Admin/GameController';
import { DataTable } from '@/components/admin/data-table';
import { DeleteButton } from '@/components/admin/delete-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { edit as shadingBuilderEdit } from '@/routes/shading/builder';
import { edit as tracingBuilderEdit } from '@/routes/tracing/builder';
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

type GamesIndexProps = {
    games: Paginated<GameRow>;
    query: {
        q?: string;
        engine?: string;
        sort?: string;
        direction?: 'asc' | 'desc';
    };
    engines: { value: string; label: string }[];
};

function statusVariant(
    status: GameStatusValue | null,
): 'default' | 'secondary' | 'destructive' | 'outline' {
    switch (status) {
        case 'active':
            return 'default';
        case 'draft':
            return 'outline';
        case 'inactive':
            return 'secondary';
        default:
            return 'secondary';
    }
}

export default function GamesIndex({ games, query, engines }: GamesIndexProps) {
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkProcessing, setBulkProcessing] = useState(false);

    setLayoutProps({
        breadcrumbs: [{ title: 'Games', href: gamesIndex.url() }],
    });

    function runBulkAction(action: 'activate' | 'deactivate') {
        setBulkProcessing(true);
        router.post(
            bulkAction.url(),
            { action, ids: selectedIds },
            {
                preserveScroll: true,
                onFinish: () => {
                    setBulkProcessing(false);
                    setSelectedIds([]);
                },
            },
        );
    }

    return (
        <>
            <Head title="Games" />

            <div className="mb-4 flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold">Games</h1>
                    <p className="text-sm text-muted-foreground">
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

            {selectedIds.length > 0 && (
                <div className="mb-3 flex items-center gap-2 rounded-lg border border-input bg-muted/40 px-3 py-2">
                    <span className="text-sm font-medium">
                        {selectedIds.length} selected
                    </span>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={bulkProcessing}
                        onClick={() => runBulkAction('activate')}
                    >
                        <CheckCircle2 className="size-4 text-green-600" />
                        Activate
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={bulkProcessing}
                        onClick={() => runBulkAction('deactivate')}
                    >
                        <XCircle className="size-4 text-amber-600" />
                        Deactivate
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedIds([])}
                    >
                        Clear
                    </Button>
                </div>
            )}

            <DataTable
                pagination={games}
                baseUrl={gamesIndex.url()}
                query={query}
                selectable
                selectedIds={selectedIds}
                onSelectionChange={setSelectedIds}
                searchPlaceholder="Search games…"
                toolbar={
                    <Select
                        value={query.engine || 'all'}
                        onValueChange={(value) =>
                            router.get(
                                gamesIndex.url(),
                                {
                                    ...query,
                                    engine: value === 'all' ? undefined : value,
                                    page: undefined,
                                },
                                { preserveState: true, preserveScroll: true },
                            )
                        }
                    >
                        <SelectTrigger className="w-44">
                            <SelectValue placeholder="All engines" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All engines</SelectItem>
                            {engines.map((engine) => (
                                <SelectItem
                                    key={engine.value}
                                    value={engine.value}
                                >
                                    {engine.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                }
                columns={[
                    {
                        key: 'name',
                        label: 'Game',
                        sortable: true,
                        render: (row) => (
                            <div className="flex items-center gap-3">
                                {row.thumbnail ? (
                                    <img
                                        src={row.thumbnail}
                                        alt=""
                                        className="size-10 rounded-md border border-input object-cover"
                                    />
                                ) : (
                                    <div className="size-10 rounded-md border border-input bg-muted" />
                                )}
                                <div>
                                    <div className="font-medium">
                                        {row.name}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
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
                        render: (row) => (
                            <Badge variant="outline">{row.engine_label}</Badge>
                        ),
                    },
                    {
                        key: 'status',
                        label: 'Status',
                        sortable: true,
                        render: (row) => (
                            <Badge variant={statusVariant(row.status)}>
                                {row.status_label}
                            </Badge>
                        ),
                    },
                    {
                        key: 'level',
                        label: 'Level',
                        sortable: true,
                        render: (row) => row.level_label ?? '—',
                    },
                    {
                        key: 'actions',
                        label: '',
                        className: 'w-32 text-right',
                        render: (row) => (
                            <div className="flex justify-end gap-1">
                                {row.engine === 'shading' && (
                                    <Button
                                        asChild
                                        variant="ghost"
                                        size="icon"
                                        className="size-8"
                                    >
                                        <Link
                                            href={shadingBuilderEdit.url({
                                                game: row.routePath,
                                            })}
                                            title="Open shading builder"
                                        >
                                            <Brush className="size-4" />
                                        </Link>
                                    </Button>
                                )}
                                {row.engine === 'tracing' && (
                                    <Button
                                        asChild
                                        variant="ghost"
                                        size="icon"
                                        className="size-8"
                                    >
                                        <Link
                                            href={tracingBuilderEdit.url({
                                                game: row.routePath,
                                            })}
                                            title="Open tracing builder"
                                        >
                                            <PenSquare className="size-4" />
                                        </Link>
                                    </Button>
                                )}
                                <Button
                                    asChild
                                    variant="ghost"
                                    size="icon"
                                    className="size-8"
                                >
                                    <Link
                                        href={editGame.url({
                                            game: row.routePath,
                                        })}
                                    >
                                        <Pencil className="size-4" />
                                    </Link>
                                </Button>
                                <DeleteButton
                                    url={destroyGame.url({
                                        game: row.routePath,
                                    })}
                                    label={`game "${row.name}"`}
                                />
                            </div>
                        ),
                    },
                ]}
            />
        </>
    );
}
