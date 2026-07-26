import {
    Brush,
    CheckCircle2,
    Eraser,
    Lightbulb,
    LoaderCircle,
    Redo2,
    RotateCcw,
    Undo2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ShadingDrawingTool } from '@/components/game/shading/drawing-layer';

type ShadingControlsProps = {
    tool: ShadingDrawingTool;
    brushSize: number;
    brushSizes: number[];
    allowUndo: boolean;
    allowEraser: boolean;
    allowHints: boolean;
    canUndo: boolean;
    canRedo: boolean;
    canCheck: boolean;
    hasDrawing: boolean;
    checking: boolean;
    disabled?: boolean;
    onToolChange: (tool: ShadingDrawingTool) => void;
    onBrushSizeChange: (size: number) => void;
    onUndo: () => void;
    onRedo: () => void;
    onReset: () => void;
    onHint: () => void;
    onCheck: () => Promise<unknown>;
};

const toolButtonClassName =
    'flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-2xl border-2 px-3 text-sm font-black outline-none focus-visible:ring-4 focus-visible:ring-duo-blue/60 disabled:cursor-not-allowed disabled:opacity-40 motion-safe:transition-transform motion-safe:active:translate-y-0.5';

const actionButtonClassName =
    'grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-slate-200 bg-white text-[#1E3A5F] shadow-[0_3px_0_#cbd5e1] outline-none hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-duo-blue/60 disabled:cursor-not-allowed disabled:opacity-40 motion-safe:transition-transform motion-safe:active:translate-y-0.5 motion-safe:active:shadow-[0_1px_0_#cbd5e1]';

export function ShadingControls({
    tool,
    brushSize,
    brushSizes,
    allowUndo,
    allowEraser,
    allowHints,
    canUndo,
    canRedo,
    canCheck,
    hasDrawing,
    checking,
    disabled = false,
    onToolChange,
    onBrushSizeChange,
    onUndo,
    onRedo,
    onReset,
    onHint,
    onCheck,
}: ShadingControlsProps) {
    const { t } = useTranslation();

    return (
        <div className="flex min-w-0 flex-wrap items-center justify-center gap-2 rounded-3xl border-2 border-white/75 bg-white/90 p-3 shadow-[0_5px_0_rgba(30,58,95,0.12)] backdrop-blur-sm sm:gap-3">
            <div
                className="flex items-center gap-2"
                role="group"
                aria-label={t('shading_tools')}
            >
                <button
                    type="button"
                    onClick={() => onToolChange('brush')}
                    aria-pressed={tool === 'brush'}
                    disabled={disabled}
                    className={`${toolButtonClassName} ${
                        tool === 'brush'
                            ? 'border-duo-darkblue bg-duo-blue text-white shadow-[0_3px_0_#0e7db3]'
                            : 'border-slate-200 bg-white text-[#1E3A5F] shadow-[0_3px_0_#cbd5e1]'
                    }`}
                >
                    <Brush className="size-5" aria-hidden="true" />
                    <span className="hidden sm:inline">
                        {t('shading_brush')}
                    </span>
                </button>

                {allowEraser && (
                    <button
                        type="button"
                        onClick={() => onToolChange('eraser')}
                        aria-pressed={tool === 'eraser'}
                        disabled={disabled}
                        className={`${toolButtonClassName} ${
                            tool === 'eraser'
                                ? 'border-duo-darkblue bg-duo-blue text-white shadow-[0_3px_0_#0e7db3]'
                                : 'border-slate-200 bg-white text-[#1E3A5F] shadow-[0_3px_0_#cbd5e1]'
                        }`}
                    >
                        <Eraser className="size-5" aria-hidden="true" />
                        <span className="hidden sm:inline">
                            {t('shading_eraser')}
                        </span>
                    </button>
                )}
            </div>

            <label className="flex min-h-12 items-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-3 text-sm font-black text-[#1E3A5F]">
                <span className="hidden md:inline">
                    {t('shading_brush_size')}
                </span>
                <span className="md:hidden" aria-hidden="true">
                    {brushSize}px
                </span>
                <select
                    value={brushSize}
                    onChange={(event) =>
                        onBrushSizeChange(Number(event.target.value))
                    }
                    disabled={disabled}
                    aria-label={t('shading_brush_size')}
                    className="min-h-10 rounded-xl bg-slate-100 px-2 font-black outline-none focus-visible:ring-2 focus-visible:ring-duo-blue"
                >
                    {brushSizes.map((size) => (
                        <option key={size} value={size}>
                            {size}px
                        </option>
                    ))}
                </select>
            </label>

            {allowUndo && (
                <div
                    className="flex items-center gap-2"
                    role="group"
                    aria-label={t('shading_history')}
                >
                    <button
                        type="button"
                        onClick={onUndo}
                        disabled={disabled || !canUndo}
                        aria-label={t('shading_undo')}
                        title={t('shading_undo')}
                        className={actionButtonClassName}
                    >
                        <Undo2 className="size-5" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        onClick={onRedo}
                        disabled={disabled || !canRedo}
                        aria-label={t('shading_redo')}
                        title={t('shading_redo')}
                        className={actionButtonClassName}
                    >
                        <Redo2 className="size-5" aria-hidden="true" />
                    </button>
                </div>
            )}

            <button
                type="button"
                onClick={onReset}
                disabled={disabled || !hasDrawing}
                aria-label={t('shading_reset')}
                title={t('shading_reset')}
                className={actionButtonClassName}
            >
                <RotateCcw className="size-5" aria-hidden="true" />
            </button>

            {allowHints && (
                <button
                    type="button"
                    onClick={onHint}
                    disabled={disabled}
                    aria-label={t('shading_hint')}
                    title={t('shading_hint')}
                    className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-[#E2A600] bg-[#FFC800] text-[#4b2f18] shadow-[0_3px_0_#E2A600] outline-none focus-visible:ring-4 focus-visible:ring-[#FFC800]/50 disabled:opacity-40 motion-safe:transition-transform motion-safe:active:translate-y-0.5"
                >
                    <Lightbulb className="size-6" aria-hidden="true" />
                </button>
            )}

            <button
                type="button"
                onClick={() => void onCheck()}
                disabled={disabled || !canCheck}
                className="flex min-h-12 min-w-32 items-center justify-center gap-2 rounded-2xl border-2 border-[#3F9100] bg-[#58CC02] px-5 text-base font-black tracking-wide text-white uppercase shadow-[0_4px_0_#3F9100] outline-none focus-visible:ring-4 focus-visible:ring-[#58CC02]/50 disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition-transform motion-safe:active:translate-y-0.5 motion-safe:active:shadow-[0_2px_0_#3F9100]"
            >
                {checking ? (
                    <LoaderCircle
                        className="size-5 motion-safe:animate-spin"
                        aria-hidden="true"
                    />
                ) : (
                    <CheckCircle2 className="size-5" aria-hidden="true" />
                )}
                {checking ? t('shading_checking') : t('shading_check')}
            </button>
        </div>
    );
}
