import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { KeyValueEntry } from '@/types/admin';

/**
 * Two-column key/value row editor for `sensory_characteristics` and
 * `gameplay` JSON columns — flat enough that drag-reorder adds no value.
 */
export function KeyValueRepeater({
    value,
    onChange,
    addLabel,
    keyPlaceholder = 'Key',
    valuePlaceholder = 'Value',
}: {
    value: KeyValueEntry[];
    onChange: (entries: KeyValueEntry[]) => void;
    addLabel: string;
    keyPlaceholder?: string;
    valuePlaceholder?: string;
}) {
    function update(index: number, patch: Partial<KeyValueEntry>) {
        const next = [...value];
        next[index] = { ...next[index], ...patch };
        onChange(next);
    }

    function move(index: number, direction: -1 | 1) {
        const target = index + direction;

        if (target < 0 || target >= value.length) {
            return;
        }

        const next = [...value];
        const [moved] = next.splice(index, 1);
        next.splice(target, 0, moved);
        onChange(next);
    }

    return (
        <div className="space-y-2">
            {value.map((entry, index) => (
                <div key={index} className="flex items-center gap-2">
                    <Input
                        value={entry.key}
                        placeholder={keyPlaceholder}
                        onChange={(event) =>
                            update(index, { key: event.target.value })
                        }
                    />
                    <Input
                        value={entry.value}
                        placeholder={valuePlaceholder}
                        onChange={(event) =>
                            update(index, { value: event.target.value })
                        }
                    />
                    <div className="flex shrink-0 items-center gap-0.5">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            disabled={index === 0}
                            onClick={() => move(index, -1)}
                        >
                            ↑
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            disabled={index === value.length - 1}
                            onClick={() => move(index, 1)}
                        >
                            ↓
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-7 text-muted-foreground hover:text-destructive"
                            onClick={() =>
                                onChange(
                                    value.filter(
                                        (_, entryIndex) => entryIndex !== index,
                                    ),
                                )
                            }
                        >
                            <Trash2 className="size-4" />
                        </Button>
                    </div>
                </div>
            ))}
            <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => onChange([...value, { key: '', value: '' }])}
            >
                <Plus className="size-4" />
                {addLabel}
            </Button>
        </div>
    );
}
