import { Check } from 'lucide-react';

type ShadingPaletteProps = {
    colors: string[];
    selectedColor: string;
    label: string;
    selectColorLabel: string;
    disabled?: boolean;
    onSelect: (color: string) => void;
};

export function ShadingPalette({
    colors,
    selectedColor,
    label,
    selectColorLabel,
    disabled = false,
    onSelect,
}: ShadingPaletteProps) {
    return (
        <fieldset
            disabled={disabled}
            className="min-w-0 rounded-3xl border-2 border-white/75 bg-white/90 p-3 shadow-[0_5px_0_rgba(30,58,95,0.12)] backdrop-blur-sm"
        >
            <legend className="px-2 text-sm font-black tracking-wide text-[#1E3A5F] uppercase">
                {label}
            </legend>
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
                {colors.map((color) => {
                    const selected =
                        color.toLowerCase() === selectedColor.toLowerCase();

                    return (
                        <button
                            key={color}
                            type="button"
                            onClick={() => onSelect(color)}
                            aria-label={`${selectColorLabel} ${color}`}
                            aria-pressed={selected}
                            className={`relative grid size-12 shrink-0 place-items-center rounded-full border-4 shadow-[0_3px_0_rgba(30,58,95,0.2)] outline-none focus-visible:ring-4 focus-visible:ring-duo-blue/60 disabled:opacity-50 motion-safe:transition-transform motion-safe:hover:scale-105 motion-safe:active:translate-y-0.5 sm:size-14 ${
                                selected
                                    ? 'border-[#1E3A5F] ring-2 ring-white'
                                    : 'border-white'
                            }`}
                            style={{ backgroundColor: color }}
                        >
                            {selected && (
                                <Check
                                    className="size-6 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
                                    strokeWidth={4}
                                    aria-hidden="true"
                                />
                            )}
                        </button>
                    );
                })}
            </div>
        </fieldset>
    );
}
