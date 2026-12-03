import { router } from '@inertiajs/react';
import { Power, PowerOff, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { bulk as bulkAction } from '@/actions/App/Http/Controllers/Admin/GameController';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';

/**
 * Floating action bar shown at the bottom of the screen while rows are
 * selected. Delete is destructive and confirmed in a dialog; activate
 * and deactivate apply immediately via the bulk endpoint.
 */
export function BulkActionBar({
    selectedIds,
    onClear,
}: {
    selectedIds: number[];
    onClear: () => void;
}) {
    const [processing, setProcessing] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);

    if (selectedIds.length === 0) {
        return null;
    }

    function run(action: 'activate' | 'deactivate' | 'delete') {
        setProcessing(true);
        router.post(
            bulkAction.url(),
            { action, ids: selectedIds },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setConfirmDelete(false);
                    if (action === 'delete') {
                        onClear();
                    }
                },
            },
        );
    }

    return (
        <>
            <div
                className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-popover py-1.5 pr-2 pl-4 shadow-lg ring-1 ring-black/5 dark:ring-white/10"
                role="toolbar"
                aria-label="Bulk actions"
            >
                <span className="mr-1 text-sm font-medium whitespace-nowrap tabular-nums">
                    {selectedIds.length} selected
                </span>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 rounded-full"
                    disabled={processing}
                    onClick={() => run('activate')}
                >
                    <Power className="size-4 text-[var(--admin-status-active)]" />
                    Activate
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 rounded-full"
                    disabled={processing}
                    onClick={() => run('deactivate')}
                >
                    <PowerOff className="size-4 text-muted-foreground" />
                    Deactivate
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                    disabled={processing}
                    onClick={() => setConfirmDelete(true)}
                >
                    <Trash2 className="size-4" />
                    Delete
                </Button>
                <div className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-full"
                    onClick={onClear}
                    aria-label="Clear selection"
                >
                    <X className="size-4" />
                </Button>
            </div>

            <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
                <DialogContent>
                    <DialogTitle>
                        Delete {selectedIds.length}{' '}
                        {selectedIds.length === 1 ? 'game' : 'games'}?
                    </DialogTitle>
                    <DialogDescription>
                        This permanently removes the selected games and their
                        configurations. This cannot be undone.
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
                            onClick={() => run('delete')}
                        >
                            {processing ? 'Deleting…' : 'Delete'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
