import { GripVertical, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

/**
 * Flat string list editor (hints, learning objectives) — the stored
 * shape is a plain string array, matching the JSON columns.
 */
export function StringListEditor({
    value,
    onChange,
    addLabel,
    placeholder,
}: {
    value: string[];
    onChange: (items: string[]) => void;
    addLabel: string;
    placeholder?: string;
}) {
    function update(index: number, next: string) {
        const items = [...value];
        items[index] = next;
        onChange(items);
    }

    function move(index: number, direction: -1 | 1) {
        const target = index + direction;

        if (target < 0 || target >= value.length) {
            return;
        }

        const items = [...value];
        const [moved] = items.splice(index, 1);
        items.splice(target, 0, moved);
        onChange(items);
    }

    return (
        <div className="space-y-2">
            {value.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                    <span className="text-muted-foreground">
                        <GripVertical className="size-4 opacity-30" />
                    </span>
                    <Input
                        value={item}
                        placeholder={placeholder}
                        onChange={(event) => update(index, event.target.value)}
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
                                        (_, itemIndex) => itemIndex !== index,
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
                onClick={() => onChange([...value, ''])}
            >
                <Plus className="size-4" />
                {addLabel}
            </Button>
        </div>
    );
}
