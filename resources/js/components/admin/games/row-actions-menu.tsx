import { Link, router } from '@inertiajs/react';
import {
    Brush,
    Copy,
    MoreHorizontal,
    PenLine,
    Pencil,
    Power,
    PowerOff,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import {
    bulk as bulkAction,
    destroy as destroyGame,
    duplicate as duplicateGame,
    edit as editGame,
} from '@/actions/App/Http/Controllers/Admin/GameController';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { edit as shadingBuilderEdit } from '@/routes/shading/builder';
import { edit as tracingBuilderEdit } from '@/routes/tracing/builder';

export type GameActionRow = {
    id: number;
    name: string;
    routePath: string;
    engine: string | null;
    status: string | null;
};

function designerLink(row: GameActionRow): { url: string; label: string } | null {
    if (row.engine === 'shading') {
        return {
            url: shadingBuilderEdit.url({ game: row.routePath }),
            label: 'Open shading designer',
        };
    }

    if (row.engine === 'tracing') {
        return {
            url: tracingBuilderEdit.url({ game: row.routePath }),
            label: 'Open tracing designer',
        };
    }

    return null;
}

/**
 * Row actions for the games table: a primary Edit action plus a "..."
 * overflow menu. Delete is destructive and always confirmed. Positions
 * are stable across rows — unavailable actions are hidden in the menu
 * rather than shifting the primary buttons.
 */
export function RowActionsMenu({ row }: { row: GameActionRow }) {
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [processing, setProcessing] = useState(false);

    const designer = designerLink(row);
    const isActive = row.status === 'active';

    function destroy() {
        setProcessing(true);
        router.delete(destroyGame.url({ game: row.routePath }), {
            preserveScroll: true,
            onFinish: () => {
                setProcessing(false);
                setConfirmDelete(false);
            },
        });
    }

    function duplicate() {
        router.post(
            duplicateGame.url({ game: row.routePath }),
            {},
            { preserveScroll: true },
        );
    }

    function toggleStatus() {
        router.post(
            bulkAction.url(),
            { action: isActive ? 'deactivate' : 'activate', ids: [row.id] },
            { preserveScroll: true },
        );
    }

    return (
        <div className="flex items-center justify-end gap-1">
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 px-2.5"
                    >
                        <Link
                            href={editGame.url({ game: row.routePath })}
                            aria-label={`Edit ${row.name}`}
                        >
                            <Pencil className="size-3.5" />
                            Edit
                        </Link>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>Edit game details</TooltipContent>
            </Tooltip>

            <DropdownMenu>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                aria-label={`More actions for ${row.name}`}
                            >
                                <MoreHorizontal className="size-4" />
                            </Button>
                        </DropdownMenuTrigger>
                    </TooltipTrigger>
                    <TooltipContent>More actions</TooltipContent>
                </Tooltip>
                <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuItem asChild>
                        <Link href={editGame.url({ game: row.routePath })}>
                            <Pencil className="size-4" />
                            Edit details
                        </Link>
                    </DropdownMenuItem>
                    {designer && (
                        <DropdownMenuItem asChild>
                            <Link href={designer.url}>
                                {row.engine === 'shading' ? (
                                    <Brush className="size-4" />
                                ) : (
                                    <PenLine className="size-4" />
                                )}
                                {designer.label}
                            </Link>
                        </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onSelect={duplicate}>
                        <Copy className="size-4" />
                        Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={toggleStatus}>
                        {isActive ? (
                            <>
                                <PowerOff className="size-4" />
                                Deactivate
                            </>
                        ) : (
                            <>
                                <Power className="size-4" />
                                Activate
                            </>
                        )}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        variant="destructive"
                        onSelect={() => setConfirmDelete(true)}
                    >
                        <Trash2 className="size-4" />
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
                <DialogContent>
                    <DialogTitle>Delete game &quot;{row.name}&quot;?</DialogTitle>
                    <DialogDescription>
                        This permanently removes the game and its
                        configuration. This cannot be undone.
                    </DialogDescription>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setConfirmDelete(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={processing}
                            onClick={destroy}
                        >
                            {processing ? 'Deleting…' : 'Delete game'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
