import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/**
 * Native color swatch + hex text input combo — replaces Filament's ColorPicker.
 */
export function ColorInput({
    value,
    onChange,
    disabled = false,
    className,
}: {
    value: string | null;
    onChange: (value: string | null) => void;
    disabled?: boolean;
    className?: string;
}) {
    const hex = value ?? '';

    return (
        <div className={cn('flex items-center gap-2', className)}>
            <input
                type="color"
                disabled={disabled}
                value={/^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#000000'}
                onChange={(event) => onChange(event.target.value)}
                className="h-9 w-10 cursor-pointer rounded-md border border-input bg-transparent p-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            />
            <Input
                type="text"
                disabled={disabled}
                value={hex}
                placeholder="#RRGGBB"
                onChange={(event) => {
                    const next = event.target.value;

                    if (next === '') {
                        onChange(null);

                        return;
                    }

                    onChange(next);
                }}
                className="w-28 font-mono"
            />
        </div>
    );
}
