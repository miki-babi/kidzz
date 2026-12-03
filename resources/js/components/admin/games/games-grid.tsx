import { Inbox, TriangleAlert } from 'lucide-react';
import { EngineBadge } from '@/components/admin/engine-badge';
import { GameThumb } from '@/components/admin/game-thumb';
import { RowActionsMenu } from '@/components/admin/games/row-actions-menu';
import { StatusToggle } from '@/components/admin/games/status-toggle';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export type GameGridRow = {
    id: number;
    name: string;
    routePath: string;
    engine: string | null;
    engine_label: string | null;
    status: string | null;
    status_label: string | null;
    level: number | null;
    level_label: string | null;
    thumbnail: string | null;
};

/**
 * Card grid for visual browsing — large thumbnails with the same badges,
 * inline status toggle and row actions as the table view.
 */
export function GamesGrid({
    games,
    loading = false,
    error = null,
    onRetry,
    selectable = false,
    selectedIds = [],
    onSelectionChange,
    emptyMessage = 'Nothing here yet.',
    onClearFilters,
}: {
    games: GameGridRow[];
    loading?: boolean;
    error?: string | null;
    onRetry?: () => void;
    selectable?: boolean;
    selectedIds?: number[];
    onSelectionChange?: (ids: number[]) => void;
    emptyMessage?: string;
    onClearFilters?: () => void;
}) {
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

    if (loading) {
        return (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                    <div
                        key={index}
                        className="overflow-hidden rounded-xl border border-border bg-card"
                    >
                        <Skeleton className="aspect-video w-full rounded-none" />
                        <div className="space-y-2 p-3">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-3 w-1/2" />
                            <div className="flex gap-2 pt-1">
                                <Skeleton className="h-5 w-16 rounded-full" />
                                <Skeleton className="h-5 w-14 rounded-full" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card px-3 py-12 text-center">
                <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10">
                    <TriangleAlert className="size-5 text-destructive" />
                </div>
                <div>
                    <p className="font-medium">Something went wrong</p>
                    <p className="text-sm text-muted-foreground">{error}</p>
                </div>
                {onRetry && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onRetry}
                    >
                        Try again
                    </Button>
                )}
            </div>
        );
    }

    if (games.length === 0) {
        return (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card px-3 py-12 text-center">
                <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                    <Inbox className="size-5 text-muted-foreground" />
                </div>
                <div>
                    <p className="font-medium">No results</p>
                    <p className="text-sm text-muted-foreground">
                        {emptyMessage}
                    </p>
                </div>
                {onClearFilters && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onClearFilters}
                    >
                        Clear filters
                    </Button>
                )}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {games.map((game) => {
                const selected = selectedIds.includes(game.id);

                return (
                    <div
                        key={game.id}
                        className={cn(
                            'group/card overflow-hidden rounded-xl border bg-card shadow-xs transition-all hover:shadow-md',
                            selected
                                ? 'border-primary/60 ring-2 ring-primary/30'
                                : 'border-border',
                        )}
                    >
                        <div className="relative">
                            <GameThumb
                                src={game.thumbnail}
                                name={game.name}
                                engine={game.engine}
                                size="lg"
                                className="rounded-none border-0"
                            />
                            {selectable && (
                                <div className="absolute top-2 left-2">
                                    <Checkbox
                                        checked={selected}
                                        onCheckedChange={() =>
                                            toggleOne(game.id)
                                        }
                                        aria-label={`Select ${game.name}`}
                                        className={cn(
                                            'border-border bg-card/90 shadow-sm backdrop-blur-xs transition-opacity data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground',
                                            !selected &&
                                                'opacity-0 group-hover/card:opacity-100 focus-visible:opacity-100 data-[state=checked]:opacity-100',
                                        )}
                                    />
                                </div>
                            )}
                            <div className="absolute top-2 right-2">
                                <StatusBadge
                                    status={game.status}
                                    label={game.status_label}
                                    className="shadow-xs"
                                />
                            </div>
                        </div>
                        <div className="space-y-2.5 p-3">
                            <div className="min-w-0">
                                <div className="truncate text-sm font-semibold">
                                    {game.name}
                                </div>
                                <div className="truncate font-mono text-xs text-muted-foreground">
                                    {game.routePath}
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                                <EngineBadge
                                    engine={game.engine}
                                    label={game.engine_label}
                                />
                                {game.level !== null && (
                                    <span className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-xs font-semibold text-muted-foreground tabular-nums">
                                        L{game.level}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center justify-between border-t border-border/60 pt-2.5">
                                <StatusToggle
                                    id={game.id}
                                    name={game.name}
                                    status={game.status}
                                />
                                <RowActionsMenu row={game} />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
