import { router } from '@inertiajs/react';
import { X } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    gameChromeButtonImageClassName,
    gameChromeHintClassName,
    gameChromeHintPanelClearanceClassName,
    gameChromePauseClassName,
    gameChromeStageClearanceClassName,
} from '@/components/game/game-chrome';
import { RewardOverlay } from '@/components/game/RewardOverlay';
import { ShadingCanvas } from '@/components/game/shading/ShadingCanvas';
import { ShadingControls } from '@/components/game/shading/ShadingControls';
import { ShadingFeedback } from '@/components/game/shading/ShadingFeedback';
import { ShadingPalette } from '@/components/game/shading/ShadingPalette';
import { useShadingRuntime } from '@/components/game/shading/use-shading-runtime';
import type {
    ShadingCheckEvent,
    ShadingCompletion,
} from '@/components/game/shading/use-shading-runtime';
import { RotateLandscapeOverlay } from '@/components/kid/rotate-landscape-overlay';
import { useKidOrientation } from '@/hooks/use-kid-orientation';
import { dashboard } from '@/routes';
import type { ShadingDefinition } from '@/types/shading';

export type ShadingGameProps = {
    definition: ShadingDefinition;
    gameRoutePath?: string;
    preview?: boolean;
    onCheck?: (event: ShadingCheckEvent) => Promise<void> | void;
    onComplete?: (completion: ShadingCompletion) => void;
    onExit?: () => void;
};

export function ShadingGame({
    definition,
    gameRoutePath,
    preview = false,
    onCheck,
    onComplete,
    onExit,
}: ShadingGameProps) {
    const { t } = useTranslation();
    const { isPortrait } = useKidOrientation(preview ? 'any' : 'landscape');
    const [paused, setPaused] = useState(false);
    const runtime = useShadingRuntime({ definition, onCheck, onComplete });
    const failedRegionKeys = useMemo(
        () =>
            runtime.validationResult?.regions
                .filter((region) => !region.passed)
                .map((region) => region.regionKey) ?? [],
        [runtime.validationResult],
    );
    const hintRegion = definition.regions.find(
        (region) => region.key === runtime.hintRegionKey,
    );
    const hintText =
        hintRegion?.hint ??
        (hintRegion
            ? t('shading_default_hint', { region: hintRegion.name })
            : null);
    const won = runtime.validationResult?.completed === true;

    const handleExit = useCallback((): void => {
        if (onExit) {
            onExit();

            return;
        }

        router.visit(dashboard.url());
    }, [onExit]);

    return (
        <div
            className="no-select relative flex h-dvh max-h-dvh w-full flex-col overflow-hidden kid-game-shell-bg"
            style={{ backgroundImage: 'url(/asset/game-bg.png)' }}
        >
            <button
                type="button"
                onClick={() => setPaused(true)}
                aria-label={t('shading_pause')}
                className={gameChromePauseClassName}
            >
                <img
                    src="/asset/pause.png"
                    alt=""
                    className={gameChromeButtonImageClassName}
                    draggable={false}
                />
            </button>

            {definition.settings.allowHints && !runtime.hintRegionKey && (
                <button
                    type="button"
                    onClick={runtime.showHint}
                    aria-label={t('shading_hint')}
                    className={gameChromeHintClassName}
                >
                    <img
                        src="/asset/hint.png"
                        alt=""
                        className={gameChromeButtonImageClassName}
                        draggable={false}
                    />
                </button>
            )}

            {hintText && (
                <div
                    className={`absolute right-4 left-4 z-30 mx-auto max-w-xl rounded-2xl border-2 border-[#FFC800] bg-[#FFF8D6] px-4 py-3 shadow-lg ${gameChromeHintPanelClearanceClassName}`}
                    role="status"
                >
                    <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-bold text-[#3C3C3C] sm:text-base">
                            <span className="mr-1" aria-hidden="true">
                                💡
                            </span>
                            {hintText}
                        </p>
                        <button
                            type="button"
                            onClick={runtime.dismissHint}
                            aria-label={t('shading_close_hint')}
                            className="grid size-11 shrink-0 place-items-center rounded-xl text-[#777777] outline-none hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-[#E2A600]"
                        >
                            <X className="size-5" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            )}

            <main
                className={`grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-3 overflow-hidden px-3 pb-3 md:grid-cols-[minmax(0,1fr)_18rem] md:grid-rows-1 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-4 lg:px-4 lg:pb-4 ${gameChromeStageClearanceClassName}`}
            >
                <ShadingCanvas
                    definition={definition}
                    strokes={runtime.strokes}
                    activeStroke={runtime.activeStroke}
                    failedRegionKeys={failedRegionKeys}
                    hintRegionKey={runtime.hintRegionKey}
                    disabled={paused || won}
                    ariaLabel={t('shading_canvas_label')}
                    zoomLabel={t('shading_zoom')}
                    zoomInLabel={t('shading_zoom_in')}
                    zoomOutLabel={t('shading_zoom_out')}
                    resetViewLabel={t('shading_reset_view')}
                    onBeginStroke={runtime.beginStroke}
                    onAppendStrokePoint={runtime.appendStrokePoint}
                    onFinishStroke={runtime.finishStroke}
                    onCancelStroke={runtime.cancelStroke}
                />

                <aside className="flex min-h-0 flex-col gap-3 overflow-y-auto pb-1">
                    <ShadingPalette
                        colors={definition.settings.palette}
                        selectedColor={runtime.selectedColor}
                        label={t('shading_palette')}
                        selectColorLabel={t('shading_select_color')}
                        disabled={paused || won}
                        onSelect={(color) => {
                            runtime.setSelectedColor(color);
                            runtime.setTool('brush');
                        }}
                    />

                    <ShadingControls
                        tool={runtime.tool}
                        brushSize={runtime.brushSize}
                        brushSizes={definition.settings.brushSizes}
                        allowUndo={definition.settings.allowUndo}
                        allowEraser={definition.settings.allowEraser}
                        allowHints={definition.settings.allowHints}
                        canUndo={runtime.canUndo}
                        canRedo={runtime.canRedo}
                        canCheck={runtime.canCheck}
                        hasDrawing={runtime.strokes.length > 0}
                        checking={runtime.checking}
                        disabled={paused || won}
                        onToolChange={runtime.setTool}
                        onBrushSizeChange={runtime.setBrushSize}
                        onUndo={runtime.undo}
                        onRedo={runtime.redo}
                        onReset={runtime.reset}
                        onHint={runtime.showHint}
                        onCheck={runtime.check}
                    />

                    <ShadingFeedback
                        result={runtime.validationResult}
                        regions={definition.regions}
                        loading={runtime.maskLoading}
                        checking={runtime.checking}
                        error={runtime.runtimeError}
                    />
                </aside>
            </main>

            {paused && (
                <div
                    className="absolute inset-0 z-40 flex items-center justify-center bg-[#1E3A5F]/70 px-6"
                    role="dialog"
                    aria-modal="true"
                    aria-label={t('shading_paused')}
                >
                    <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-3xl bg-white px-8 py-10 shadow-xl">
                        <p className="text-2xl font-extrabold text-[#1E3A5F]">
                            {t('shading_paused')}
                        </p>
                        <button
                            type="button"
                            onClick={() => setPaused(false)}
                            className="w-full rounded-2xl bg-[#58CC02] py-3.5 text-lg font-extrabold tracking-wide text-white uppercase shadow-[0_4px_0_#3F9100] outline-none focus-visible:ring-4 focus-visible:ring-[#58CC02]/50 motion-safe:transition-transform motion-safe:active:translate-y-0.5"
                        >
                            {t('shading_resume')}
                        </button>
                        <button
                            type="button"
                            onClick={handleExit}
                            className="w-full rounded-2xl border-2 border-[#E5E5E5] bg-white py-3.5 text-lg font-extrabold tracking-wide text-[#3C3C3C] uppercase outline-none focus-visible:ring-4 focus-visible:ring-slate-300 motion-safe:transition-transform motion-safe:active:scale-[0.98]"
                        >
                            {t('shading_exit')}
                        </button>
                    </div>
                </div>
            )}

            {won && preview && (
                <div
                    className="absolute inset-0 z-40 grid place-items-center bg-[#1E3A5F]/45 px-6"
                    role="dialog"
                    aria-modal="true"
                    aria-label={t('shading_preview_complete')}
                >
                    <div className="rounded-3xl bg-white px-8 py-7 text-center shadow-2xl">
                        <p className="text-4xl" aria-hidden="true">
                            🎉
                        </p>
                        <p className="mt-2 text-2xl font-black text-[#1E3A5F]">
                            {t('shading_preview_complete')}
                        </p>
                        <p className="mt-1 font-bold text-slate-600">
                            {t('shading_score', {
                                score: runtime.validationResult?.score ?? 0,
                            })}
                        </p>
                    </div>
                </div>
            )}

            {won && !preview && gameRoutePath && (
                <RewardOverlay
                    stars={runtime.validationResult?.stars ?? 0}
                    gameRoute={gameRoutePath}
                />
            )}

            {!preview && <RotateLandscapeOverlay active={isPortrait} />}
        </div>
    );
}

export default ShadingGame;
