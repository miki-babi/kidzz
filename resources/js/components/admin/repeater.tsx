import {
    closestCenter,
    DndContext,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, GripVertical, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * Generic repeater for nested form arrays — replaces Filament's Repeater.
 *
 * Items carry a stable client-side `_key` used for react keys and dnd
 * ordering. Use `withRepeaterKeys()` when seeding initial form state and
 * `stripRepeaterKeys()` to deep-clean form data before submit.
 */

let nextGeneratedId = 1;

function generateKey(): string {
    nextGeneratedId += 1;

    return `ri-${nextGeneratedId}-${Math.random().toString(36).slice(2, 8)}`;
}

export function withRepeaterKeys<T extends object>(
    items: T[] | null | undefined,
): (T & { _key: string })[] {
    return (items ?? []).map((item) => ({
        ...item,
        _key: generateKey(),
    }));
}

export function stripRepeaterKeys<T>(value: T): T {
    if (Array.isArray(value)) {
        return value.map((entry) => stripRepeaterKeys(entry)) as T;
    }

    if (value !== null && typeof value === 'object') {
        const cleaned: Record<string, unknown> = {};

        for (const [key, entry] of Object.entries(value)) {
            if (key === '_key') {
                continue;
            }

            cleaned[key] = stripRepeaterKeys(entry);
        }

        return cleaned as T;
    }

    return value;
}

function SortableRepeaterItem({
    id,
    collapsed,
    onToggleCollapse,
    onRemove,
    label,
    children,
}: {
    id: string;
    collapsed: boolean;
    onToggleCollapse: () => void;
    onRemove: (() => void) | null;
    label: string;
    children: ReactNode;
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    return (
        <div
            ref={setNodeRef}
            style={{
                transform: CSS.Transform.toString(transform),
                transition,
            }}
            className={cn(
                'rounded-lg border border-input bg-background',
                isDragging && 'z-10 opacity-80 shadow-lg',
            )}
        >
            <div className="flex items-center gap-1 border-b border-input/60 px-2 py-1.5">
                <button
                    type="button"
                    className="cursor-grab touch-none rounded p-1 text-muted-foreground hover:text-foreground active:cursor-grabbing"
                    {...attributes}
                    {...listeners}
                >
                    <GripVertical className="size-4" />
                </button>
                <button
                    type="button"
                    onClick={onToggleCollapse}
                    className="flex min-w-0 flex-1 items-center gap-1.5 rounded px-1 py-0.5 text-left text-sm font-medium text-foreground hover:bg-accent"
                >
                    <ChevronDown
                        className={cn(
                            'size-4 shrink-0 transition-transform',
                            collapsed && '-rotate-90',
                        )}
                    />
                    <span className="truncate">{label}</span>
                </button>
                {onRemove && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7 text-muted-foreground hover:text-destructive"
                        onClick={onRemove}
                    >
                        <Trash2 className="size-4" />
                    </Button>
                )}
            </div>
            {!collapsed && <div className="space-y-4 p-4">{children}</div>}
        </div>
    );
}

export function Repeater<T extends { _key: string }>({
    items,
    onChange,
    renderItem,
    itemLabel,
    createItem,
    addLabel = 'Add item',
    minItems = 0,
    collapsible = true,
}: {
    items: T[];
    onChange: (items: T[]) => void;
    renderItem: (
        item: T,
        index: number,
        update: (patch: Partial<T>) => void,
    ) => ReactNode;
    itemLabel: (item: T, index: number) => string;
    createItem: () => Omit<T, '_key'>;
    addLabel?: string;
    minItems?: number;
    collapsible?: boolean;
}) {
    const [collapsedKeys, setCollapsedKeys] = useState<Record<string, boolean>>(
        {},
    );

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );

    const keys = items.map((item) => item._key);

    const handleDragEnd = useCallback(
        (event: DragEndEvent) => {
            const { active, over } = event;

            if (!over || active.id === over.id) {
                return;
            }

            const from = keys.indexOf(String(active.id));
            const to = keys.indexOf(String(over.id));

            if (from === -1 || to === -1) {
                return;
            }

            const reordered = [...items];
            const [moved] = reordered.splice(from, 1);
            reordered.splice(to, 0, moved);
            onChange(reordered);
        },
        [items, keys, onChange],
    );

    const addItem = useCallback(() => {
        const item = { ...createItem(), _key: generateKey() } as T;
        onChange([...items, item]);
    }, [createItem, items, onChange]);

    // Seed minimum item count when the repeater first mounts.
    useEffect(() => {
        if (items.length < minItems) {
            const missing = minItems - items.length;
            const additions = Array.from(
                { length: missing },
                () => ({ ...createItem(), _key: generateKey() }) as T,
            );
            onChange([...items, ...additions]);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [minItems]);

    return (
        <div className="space-y-2">
            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={keys}
                    strategy={verticalListSortingStrategy}
                >
                    {items.map((item, index) => {
                        const collapsed =
                            collapsible && collapsedKeys[item._key] === true;

                        const update = (patch: Partial<T>) => {
                            const next = [...items];
                            next[index] = { ...next[index], ...patch };
                            onChange(next);
                        };

                        return (
                            <SortableRepeaterItem
                                key={item._key}
                                id={item._key}
                                collapsed={collapsed}
                                onToggleCollapse={() =>
                                    setCollapsedKeys((previous) => ({
                                        ...previous,
                                        [item._key]: !collapsed,
                                    }))
                                }
                                onRemove={
                                    items.length > minItems
                                        ? () =>
                                              onChange(
                                                  items.filter(
                                                      (_, itemIndex) =>
                                                          itemIndex !== index,
                                                  ),
                                              )
                                        : null
                                }
                                label={itemLabel(item, index)}
                            >
                                {renderItem(item, index, update)}
                            </SortableRepeaterItem>
                        );
                    })}
                </SortableContext>
            </DndContext>

            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addItem}
                className="w-full"
            >
                <Plus className="size-4" />
                {addLabel}
            </Button>
        </div>
    );
}
