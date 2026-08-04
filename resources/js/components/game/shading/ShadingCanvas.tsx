import type Konva from 'konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Group, Image as KonvaImage, Layer, Rect, Stage } from 'react-konva';
import type { ShadingStroke } from '@/components/game/shading/drawing-layer';
import {
    createRegionOverlayCanvases,
    DEFAULT_REGION_BORDER_THICKNESS,
    rasterizeClippedStrokeToImageData,
    rasterizeStrokesToImageData,
} from '@/components/game/shading/drawing-layer';
import type { Point, ShadingDefinition } from '@/types/shading';

const REGION_BASE_BORDER_COLOR = { r: 0, g: 0, b: 0 } as const;
const SELECTION_BORDER_COLOR = { r: 37, g: 99, b: 235 } as const;
const HINT_BORDER_COLOR = { r: 245, g: 158, b: 11 } as const;
const FAILED_BORDER_COLOR = { r: 239, g: 68, b: 68 } as const;

type ViewState = {
    x: number;
    y: number;
};

type ShadingCanvasProps = {
    definition: ShadingDefinition;
    strokes: ShadingStroke[];
    activeStroke: ShadingStroke | null;
    selectedRegionKey: string | null;
    maskImageData: ImageData | null;
    tool: 'brush' | 'eraser' | 'none';
    failedRegionKeys: string[];
    hintRegionKey: string | null;
    disabled?: boolean;
    ariaLabel: string;
    onHitTestRegion: (point: Point) => string | null;
    onSelectRegion: (regionKey: string) => void;
    onBeginStroke: (point: Point, regionKey?: string) => void;
    onAppendStrokePoint: (point: Point) => void;
    onFinishStroke: () => void;
    onCancelStroke: () => void;
};

function useCanvasImage(url: string): {
    image: HTMLImageElement | null;
    error: boolean;
} {
    const [image, setImage] = useState<HTMLImageElement | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        let active = true;
        const nextImage = new Image();

        if (!url.startsWith('data:') && !url.startsWith('blob:')) {
            nextImage.crossOrigin = 'anonymous';
        }

        nextImage.decoding = 'async';
        nextImage.onload = () => {
            if (active) {
                setImage(nextImage);
                setError(false);
            }
        };
        nextImage.onerror = () => {
            if (active) {
                setImage(null);
                setError(true);
            }
        };
        nextImage.src = url;

        return () => {
            active = false;
        };
    }, [url]);

    return { image, error };
}

function imageDataToCanvas(imageData: ImageData): HTMLCanvasElement | null {
    if (typeof document === 'undefined') {
        return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = imageData.width;
    canvas.height = imageData.height;
    const context = canvas.getContext('2d');

    if (!context) {
        return null;
    }

    context.putImageData(imageData, 0, 0);

    return canvas;
}

export function ShadingCanvas({
    definition,
    strokes,
    activeStroke,
    selectedRegionKey,
    maskImageData,
    tool,
    failedRegionKeys,
    hintRegionKey,
    disabled = false,
    ariaLabel,
    onHitTestRegion,
    onSelectRegion,
    onBeginStroke,
    onAppendStrokePoint,
    onFinishStroke,
    onCancelStroke,
}: ShadingCanvasProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<Konva.Stage>(null);
    const viewportRef = useRef({ width: 0, height: 0 });
    const viewRef = useRef<ViewState>({ x: 0, y: 0 });
    const initializedRef = useRef(false);
    const spacePressedRef = useRef(false);
    const drawingPointerRef = useRef<number | null>(null);
    const panningPointerRef = useRef<number | null>(null);
    const panLastRef = useRef<Point | null>(null);
    const touchPointersRef = useRef(new Map<number, Point>());
    const [viewport, setViewport] = useState({ width: 0, height: 0 });
    const [view, setViewState] = useState<ViewState>({
        x: 0,
        y: 0,
    });
    const { image: artwork, error: artworkError } = useCanvasImage(
        definition.artworkUrl,
    );

    const baseScale = useMemo(() => {
        if (viewport.width === 0 || viewport.height === 0) {
            return 1;
        }

        return Math.max(
            0.01,
            Math.min(
                (viewport.width - 24) / definition.width,
                (viewport.height - 24) / definition.height,
            ),
        );
    }, [definition.height, definition.width, viewport.height, viewport.width]);
    const actualScale = baseScale;

    const setView = useCallback(
        (next: ViewState | ((current: ViewState) => ViewState)): void => {
            setViewState((current) => {
                const resolved =
                    typeof next === 'function' ? next(current) : next;
                viewRef.current = resolved;

                return resolved;
            });
        },
        [],
    );

    useEffect(() => {
        const container = containerRef.current;

        if (!container) {
            return;
        }

        const updateSize = (): void => {
            const rect = container.getBoundingClientRect();
            const next = {
                width: Math.max(1, Math.round(rect.width)),
                height: Math.max(1, Math.round(rect.height)),
            };
            const previous = viewportRef.current;
            viewportRef.current = next;
            setViewport(next);

            if (!initializedRef.current) {
                initializedRef.current = true;
                setView({ x: next.width / 2, y: next.height / 2 });

                return;
            }

            setView((current) => ({
                ...current,
                x: current.x + (next.width - previous.width) / 2,
                y: current.y + (next.height - previous.height) / 2,
            }));
        };

        updateSize();
        const observer = new ResizeObserver(updateSize);
        observer.observe(container);

        return () => observer.disconnect();
    }, [setView]);

    useEffect(() => {
        const isCanvasFocused = (): boolean => {
            const container = containerRef.current;
            const activeElement = document.activeElement;

            return Boolean(
                container &&
                activeElement &&
                container.contains(activeElement) &&
                activeElement.tagName !== 'BUTTON',
            );
        };
        const onKeyDown = (event: KeyboardEvent): void => {
            if (event.code !== 'Space' || !isCanvasFocused()) {
                return;
            }

            event.preventDefault();
            spacePressedRef.current = true;
        };
        const onKeyUp = (event: KeyboardEvent): void => {
            if (event.code === 'Space') {
                spacePressedRef.current = false;
            }
        };
        const onBlur = (): void => {
            spacePressedRef.current = false;
        };

        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        window.addEventListener('blur', onBlur);

        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            window.removeEventListener('blur', onBlur);
        };
    }, []);

    const stagePointFromClient = useCallback(
        (clientX: number, clientY: number): Point => {
            const rect = stageRef.current?.container().getBoundingClientRect();

            return {
                x: clientX - (rect?.left ?? 0),
                y: clientY - (rect?.top ?? 0),
            };
        },
        [],
    );

    const toNativePoint = useCallback(
        (screenPoint: Point, shouldClamp = true): Point => {
            const current = viewRef.current;
            const point = {
                x:
                    (screenPoint.x - current.x) / baseScale +
                    definition.width / 2,
                y:
                    (screenPoint.y - current.y) / baseScale +
                    definition.height / 2,
            };

            if (!shouldClamp) {
                return point;
            }

            return {
                x: Math.min(definition.width - 1, Math.max(0, point.x)),
                y: Math.min(definition.height - 1, Math.max(0, point.y)),
            };
        },
        [baseScale, definition.height, definition.width],
    );

    const handlePointerDown = useCallback(
        (event: KonvaEventObject<PointerEvent>): void => {
            if (disabled) {
                return;
            }

            event.evt.preventDefault();
            containerRef.current?.focus({ preventScroll: true });
            const screenPoint = stagePointFromClient(
                event.evt.clientX,
                event.evt.clientY,
            );

            try {
                stageRef.current
                    ?.container()
                    .setPointerCapture(event.evt.pointerId);
            } catch {
                // Pointer capture is best-effort on older touch browsers.
            }

            if (event.evt.pointerType === 'touch') {
                touchPointersRef.current.set(event.evt.pointerId, screenPoint);

                if (touchPointersRef.current.size >= 2) {
                    drawingPointerRef.current = null;
                    onCancelStroke();

                    return;
                }
            }

            if (event.evt.button === 1 || spacePressedRef.current) {
                panningPointerRef.current = event.evt.pointerId;
                panLastRef.current = screenPoint;
                onCancelStroke();

                return;
            }

            const native = toNativePoint(screenPoint, false);
            const isInside =
                native.x >= 0 &&
                native.y >= 0 &&
                native.x < definition.width &&
                native.y < definition.height;

            if (!isInside || event.evt.button > 0) {
                return;
            }

            const regionAtPoint = onHitTestRegion(native);

            if (!regionAtPoint) {
                return;
            }

            if (regionAtPoint !== selectedRegionKey || tool === 'none') {
                onSelectRegion(regionAtPoint);
            }

            drawingPointerRef.current = event.evt.pointerId;
            onBeginStroke(native, regionAtPoint);
        },
        [
            definition.height,
            definition.width,
            disabled,
            onBeginStroke,
            onCancelStroke,
            onHitTestRegion,
            onSelectRegion,
            selectedRegionKey,
            stagePointFromClient,
            toNativePoint,
            tool,
        ],
    );

    const handlePointerMove = useCallback(
        (event: KonvaEventObject<PointerEvent>): void => {
            const screenPoint = stagePointFromClient(
                event.evt.clientX,
                event.evt.clientY,
            );

            if (event.evt.pointerType === 'touch') {
                touchPointersRef.current.set(event.evt.pointerId, screenPoint);

                if (touchPointersRef.current.size >= 2) {
                    return;
                }
            }

            if (panningPointerRef.current === event.evt.pointerId) {
                const previous = panLastRef.current;

                if (previous) {
                    const dx = screenPoint.x - previous.x;
                    const dy = screenPoint.y - previous.y;
                    setView((current) => ({
                        ...current,
                        x: current.x + dx,
                        y: current.y + dy,
                    }));
                }

                panLastRef.current = screenPoint;

                return;
            }

            if (drawingPointerRef.current === event.evt.pointerId) {
                onAppendStrokePoint(toNativePoint(screenPoint));
            }
        },
        [
            onAppendStrokePoint,
            setView,
            stagePointFromClient,
            toNativePoint,
        ],
    );

    const handlePointerUp = useCallback(
        (event: KonvaEventObject<PointerEvent>): void => {
            touchPointersRef.current.delete(event.evt.pointerId);

            if (panningPointerRef.current === event.evt.pointerId) {
                panningPointerRef.current = null;
                panLastRef.current = null;
            }

            if (drawingPointerRef.current === event.evt.pointerId) {
                drawingPointerRef.current = null;
                onFinishStroke();
            }
        },
        [onFinishStroke],
    );

    const handlePointerCancel = useCallback(
        (event: KonvaEventObject<PointerEvent>): void => {
            touchPointersRef.current.delete(event.evt.pointerId);
            drawingPointerRef.current = null;
            panningPointerRef.current = null;
            panLastRef.current = null;
            onCancelStroke();
        },
        [onCancelStroke],
    );

    const selectedRegion = useMemo(
        () =>
            definition.regions.find(
                (region) => region.key === selectedRegionKey,
            ) ?? null,
        [definition.regions, selectedRegionKey],
    );
    const hintRegion = useMemo(
        () =>
            definition.regions.find((region) => region.key === hintRegionKey) ??
            null,
        [definition.regions, hintRegionKey],
    );
    const baseRegionOverlays = useMemo(() => {
        if (!maskImageData) {
            return [];
        }

        return definition.regions.map((region) => ({
            key: region.key,
            overlay: createRegionOverlayCanvases(maskImageData, region, {
                borderColor: REGION_BASE_BORDER_COLOR,
                borderThickness: DEFAULT_REGION_BORDER_THICKNESS,
            }),
        }));
    }, [definition.regions, maskImageData]);
    const selectionOverlay = useMemo(() => {
        if (!maskImageData || !selectedRegion) {
            return null;
        }

        return createRegionOverlayCanvases(maskImageData, selectedRegion, {
            borderColor: SELECTION_BORDER_COLOR,
            borderThickness: DEFAULT_REGION_BORDER_THICKNESS,
        });
    }, [maskImageData, selectedRegion]);
    const hintOverlay = useMemo(() => {
        if (
            !maskImageData ||
            !hintRegion ||
            hintRegion.key === selectedRegionKey
        ) {
            return null;
        }

        return createRegionOverlayCanvases(maskImageData, hintRegion, {
            borderColor: HINT_BORDER_COLOR,
            borderThickness: DEFAULT_REGION_BORDER_THICKNESS,
        });
    }, [hintRegion, maskImageData, selectedRegionKey]);
    const failedOverlays = useMemo(() => {
        if (!maskImageData || failedRegionKeys.length === 0) {
            return [];
        }

        return definition.regions
            .filter(
                (region) =>
                    failedRegionKeys.includes(region.key) &&
                    region.key !== selectedRegionKey,
            )
            .map((region) => ({
                key: region.key,
                overlay: createRegionOverlayCanvases(maskImageData, region, {
                    borderColor: FAILED_BORDER_COLOR,
                    borderThickness: DEFAULT_REGION_BORDER_THICKNESS,
                }),
            }));
    }, [
        definition.regions,
        failedRegionKeys,
        maskImageData,
        selectedRegionKey,
    ]);
    const finishedStrokesCanvas = useMemo(() => {
        if (strokes.length === 0) {
            return null;
        }

        return imageDataToCanvas(
            rasterizeStrokesToImageData(
                definition.width,
                definition.height,
                strokes,
                maskImageData
                    ? {
                          mask: maskImageData,
                          regions: definition.regions,
                      }
                    : undefined,
            ),
        );
    }, [
        definition.height,
        definition.regions,
        definition.width,
        maskImageData,
        strokes,
    ]);
    const activeStrokeCanvas = useMemo(() => {
        if (!activeStroke || !maskImageData) {
            return null;
        }

        const region = definition.regions.find(
            (entry) => entry.key === activeStroke.regionKey,
        );

        if (!region) {
            return null;
        }

        return imageDataToCanvas(
            rasterizeClippedStrokeToImageData(
                definition.width,
                definition.height,
                activeStroke,
                maskImageData,
                region,
            ),
        );
    }, [
        activeStroke,
        definition.height,
        definition.regions,
        definition.width,
        maskImageData,
    ]);

    return (
        <div
            ref={containerRef}
            tabIndex={0}
            role="application"
            aria-label={ariaLabel}
            className="relative size-full min-h-64 overflow-hidden rounded-3xl border-4 border-white/80 bg-slate-100 shadow-[0_8px_0_rgba(30,58,95,0.16)] outline-none focus-visible:ring-4 focus-visible:ring-duo-blue/70 motion-reduce:transition-none"
        >
            {viewport.width > 0 && viewport.height > 0 && (
                <Stage
                    ref={stageRef}
                    width={viewport.width}
                    height={viewport.height}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerCancel}
                    className="touch-none"
                    style={{
                        cursor:
                            tool === 'none'
                                ? 'pointer'
                                : tool === 'eraser'
                                  ? 'cell'
                                  : 'crosshair',
                    }}
                >
                    <Layer listening={false}>
                        <Group
                            x={view.x}
                            y={view.y}
                            offsetX={definition.width / 2}
                            offsetY={definition.height / 2}
                            scaleX={actualScale}
                            scaleY={actualScale}
                        >
                            <Rect
                                x={0}
                                y={0}
                                width={definition.width}
                                height={definition.height}
                                fill="#ffffff"
                            />
                            {artwork && (
                                <KonvaImage
                                    image={artwork}
                                    x={0}
                                    y={0}
                                    width={definition.width}
                                    height={definition.height}
                                />
                            )}
                            {baseRegionOverlays.map(({ key, overlay }) => (
                                <KonvaImage
                                    key={`region-fill-${key}`}
                                    image={overlay.fill}
                                    x={0}
                                    y={0}
                                    width={definition.width}
                                    height={definition.height}
                                />
                            ))}
                            {baseRegionOverlays.map(({ key, overlay }) => (
                                <KonvaImage
                                    key={`region-border-${key}`}
                                    image={overlay.border}
                                    x={0}
                                    y={0}
                                    width={definition.width}
                                    height={definition.height}
                                />
                            ))}
                        </Group>
                    </Layer>

                    <Layer>
                        <Group
                            x={view.x}
                            y={view.y}
                            offsetX={definition.width / 2}
                            offsetY={definition.height / 2}
                            scaleX={actualScale}
                            scaleY={actualScale}
                        >
                            {finishedStrokesCanvas && (
                                <KonvaImage
                                    image={finishedStrokesCanvas}
                                    x={0}
                                    y={0}
                                    width={definition.width}
                                    height={definition.height}
                                    listening={false}
                                />
                            )}

                            {activeStrokeCanvas && activeStroke && (
                                <KonvaImage
                                    image={activeStrokeCanvas}
                                    x={0}
                                    y={0}
                                    width={definition.width}
                                    height={definition.height}
                                    globalCompositeOperation={
                                        activeStroke.tool === 'eraser'
                                            ? 'destination-out'
                                            : 'source-over'
                                    }
                                    listening={false}
                                />
                            )}
                        </Group>
                    </Layer>

                    <Layer listening={false}>
                        <Group
                            x={view.x}
                            y={view.y}
                            offsetX={definition.width / 2}
                            offsetY={definition.height / 2}
                            scaleX={actualScale}
                            scaleY={actualScale}
                        >
                            {failedOverlays.map(({ key, overlay }) => (
                                <KonvaImage
                                    key={`failed-border-${key}`}
                                    image={overlay.border}
                                    x={0}
                                    y={0}
                                    width={definition.width}
                                    height={definition.height}
                                />
                            ))}

                            {hintOverlay && (
                                <KonvaImage
                                    image={hintOverlay.border}
                                    x={0}
                                    y={0}
                                    width={definition.width}
                                    height={definition.height}
                                />
                            )}

                            {selectionOverlay && (
                                <KonvaImage
                                    image={selectionOverlay.border}
                                    x={0}
                                    y={0}
                                    width={definition.width}
                                    height={definition.height}
                                />
                            )}
                        </Group>
                    </Layer>
                </Stage>
            )}

            {artworkError && (
                <div className="pointer-events-none absolute inset-0 grid place-items-center bg-white/85 px-6 text-center text-sm font-bold text-red-700">
                    Unable to load the artwork.
                </div>
            )}
        </div>
    );
}
