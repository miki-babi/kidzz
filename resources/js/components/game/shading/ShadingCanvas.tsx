import type Konva from 'konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import { Maximize2, Minus, Plus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    Circle,
    Group,
    Image as KonvaImage,
    Layer,
    Line,
    Rect,
    Stage,
} from 'react-konva';
import type { ShadingStroke } from '@/components/game/shading/drawing-layer';
import { clampZoom } from '@/lib/shading/coords';
import type { Point, ShadingDefinition } from '@/types/shading';

type ViewState = {
    x: number;
    y: number;
    zoom: number;
};

type PinchState = {
    startDistance: number;
    startZoom: number;
    nativeCenter: Point;
};

type ShadingCanvasProps = {
    definition: ShadingDefinition;
    strokes: ShadingStroke[];
    activeStroke: ShadingStroke | null;
    failedRegionKeys: string[];
    hintRegionKey: string | null;
    disabled?: boolean;
    ariaLabel: string;
    zoomLabel: string;
    zoomInLabel: string;
    zoomOutLabel: string;
    resetViewLabel: string;
    onBeginStroke: (point: Point) => void;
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

function flattenPoints(points: Point[]): number[] {
    return points.flatMap((point) => [point.x, point.y]);
}

function pointerDistance(a: Point, b: Point): number {
    return Math.hypot(a.x - b.x, a.y - b.y);
}

function pointerCenter(a: Point, b: Point): Point {
    return {
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2,
    };
}

export function ShadingCanvas({
    definition,
    strokes,
    activeStroke,
    failedRegionKeys,
    hintRegionKey,
    disabled = false,
    ariaLabel,
    zoomLabel,
    zoomInLabel,
    zoomOutLabel,
    resetViewLabel,
    onBeginStroke,
    onAppendStrokePoint,
    onFinishStroke,
    onCancelStroke,
}: ShadingCanvasProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<Konva.Stage>(null);
    const viewportRef = useRef({ width: 0, height: 0 });
    const viewRef = useRef<ViewState>({ x: 0, y: 0, zoom: 1 });
    const initializedRef = useRef(false);
    const spacePressedRef = useRef(false);
    const drawingPointerRef = useRef<number | null>(null);
    const panningPointerRef = useRef<number | null>(null);
    const panLastRef = useRef<Point | null>(null);
    const touchPointersRef = useRef(new Map<number, Point>());
    const pinchRef = useRef<PinchState | null>(null);
    const pinchActiveRef = useRef(false);
    const [viewport, setViewport] = useState({ width: 0, height: 0 });
    const [view, setViewState] = useState<ViewState>({
        x: 0,
        y: 0,
        zoom: 1,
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
    const actualScale = baseScale * view.zoom;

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
                setView({ x: next.width / 2, y: next.height / 2, zoom: 1 });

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
            const scale = baseScale * current.zoom;
            const point = {
                x: (screenPoint.x - current.x) / scale + definition.width / 2,
                y: (screenPoint.y - current.y) / scale + definition.height / 2,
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

    const zoomAt = useCallback(
        (screenPoint: Point, nextZoom: number): void => {
            const current = viewRef.current;
            const zoom = clampZoom(nextZoom);
            const oldScale = baseScale * current.zoom;
            const nextScale = baseScale * zoom;
            const native = {
                x:
                    (screenPoint.x - current.x) / oldScale +
                    definition.width / 2,
                y:
                    (screenPoint.y - current.y) / oldScale +
                    definition.height / 2,
            };

            setView({
                zoom,
                x:
                    screenPoint.x -
                    (native.x - definition.width / 2) * nextScale,
                y:
                    screenPoint.y -
                    (native.y - definition.height / 2) * nextScale,
            });
        },
        [baseScale, definition.height, definition.width, setView],
    );

    const beginPinch = useCallback((): void => {
        const points = [...touchPointersRef.current.values()];

        if (points.length < 2) {
            return;
        }

        const center = pointerCenter(points[0], points[1]);
        pinchRef.current = {
            startDistance: Math.max(1, pointerDistance(points[0], points[1])),
            startZoom: viewRef.current.zoom,
            nativeCenter: toNativePoint(center, false),
        };
        pinchActiveRef.current = true;
        drawingPointerRef.current = null;
        onCancelStroke();
    }, [onCancelStroke, toNativePoint]);

    const updatePinch = useCallback((): void => {
        const points = [...touchPointersRef.current.values()];
        const pinch = pinchRef.current;

        if (points.length < 2 || !pinch) {
            return;
        }

        const center = pointerCenter(points[0], points[1]);
        const distance = pointerDistance(points[0], points[1]);
        const zoom = clampZoom(
            pinch.startZoom * (distance / pinch.startDistance),
        );
        const scale = baseScale * zoom;

        setView({
            zoom,
            x: center.x - (pinch.nativeCenter.x - definition.width / 2) * scale,
            y:
                center.y -
                (pinch.nativeCenter.y - definition.height / 2) * scale,
        });
    }, [baseScale, definition.height, definition.width, setView]);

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
                    beginPinch();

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

            drawingPointerRef.current = event.evt.pointerId;
            onBeginStroke(native);
        },
        [
            beginPinch,
            definition.height,
            definition.width,
            disabled,
            onBeginStroke,
            onCancelStroke,
            stagePointFromClient,
            toNativePoint,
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

                if (
                    touchPointersRef.current.size >= 2 ||
                    pinchActiveRef.current
                ) {
                    updatePinch();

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
            updatePinch,
        ],
    );

    const handlePointerUp = useCallback(
        (event: KonvaEventObject<PointerEvent>): void => {
            touchPointersRef.current.delete(event.evt.pointerId);

            if (panningPointerRef.current === event.evt.pointerId) {
                panningPointerRef.current = null;
                panLastRef.current = null;
            }

            if (pinchActiveRef.current) {
                if (touchPointersRef.current.size < 2) {
                    pinchRef.current = null;
                }

                if (touchPointersRef.current.size === 0) {
                    pinchActiveRef.current = false;
                }

                return;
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
            pinchRef.current = null;
            pinchActiveRef.current = false;
            onCancelStroke();
        },
        [onCancelStroke],
    );

    const handleWheel = useCallback(
        (event: KonvaEventObject<WheelEvent>): void => {
            event.evt.preventDefault();
            const pointer = stageRef.current?.getPointerPosition();

            if (!pointer) {
                return;
            }

            const factor = Math.exp(-event.evt.deltaY * 0.0015);
            zoomAt(pointer, viewRef.current.zoom * factor);
        },
        [zoomAt],
    );

    const resetView = useCallback((): void => {
        setView({
            x: viewportRef.current.width / 2,
            y: viewportRef.current.height / 2,
            zoom: 1,
        });
    }, [setView]);

    const zoomFromCenter = useCallback(
        (factor: number): void => {
            zoomAt(
                {
                    x: viewportRef.current.width / 2,
                    y: viewportRef.current.height / 2,
                },
                viewRef.current.zoom * factor,
            );
        },
        [zoomAt],
    );

    const failedRegions = definition.regions.filter((region) =>
        failedRegionKeys.includes(region.key),
    );
    const hintRegion = definition.regions.find(
        (region) => region.key === hintRegionKey,
    );
    const visibleStrokes = activeStroke ? [...strokes, activeStroke] : strokes;
    const zoomPercent = Math.round(view.zoom * 100);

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
                    onWheel={handleWheel}
                    className="touch-none"
                >
                    <Layer>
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
                                listening={false}
                            />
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
                            {visibleStrokes.map((stroke) => {
                                const compositeOperation =
                                    stroke.tool === 'eraser'
                                        ? 'destination-out'
                                        : 'source-over';

                                if (stroke.points.length === 1) {
                                    return (
                                        <Circle
                                            key={stroke.id}
                                            x={stroke.points[0].x}
                                            y={stroke.points[0].y}
                                            radius={Math.max(
                                                0.5,
                                                stroke.brushSize / 2,
                                            )}
                                            fill={stroke.color}
                                            globalCompositeOperation={
                                                compositeOperation
                                            }
                                            listening={false}
                                        />
                                    );
                                }

                                return (
                                    <Line
                                        key={stroke.id}
                                        points={flattenPoints(stroke.points)}
                                        stroke={stroke.color}
                                        strokeWidth={stroke.brushSize}
                                        lineCap="round"
                                        lineJoin="round"
                                        globalCompositeOperation={
                                            compositeOperation
                                        }
                                        listening={false}
                                    />
                                );
                            })}

                            {artwork && (
                                <KonvaImage
                                    image={artwork}
                                    x={0}
                                    y={0}
                                    width={definition.width}
                                    height={definition.height}
                                    globalCompositeOperation="multiply"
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
                            {failedRegions.map((region) => (
                                <Rect
                                    key={`failed-${region.key}`}
                                    x={region.bounds.minX}
                                    y={region.bounds.minY}
                                    width={
                                        region.bounds.maxX -
                                        region.bounds.minX +
                                        1
                                    }
                                    height={
                                        region.bounds.maxY -
                                        region.bounds.minY +
                                        1
                                    }
                                    stroke="#ef4444"
                                    strokeWidth={3 / actualScale}
                                    dash={[8 / actualScale, 6 / actualScale]}
                                    fill="rgba(239,68,68,0.08)"
                                />
                            ))}

                            {hintRegion && (
                                <Rect
                                    x={hintRegion.bounds.minX}
                                    y={hintRegion.bounds.minY}
                                    width={
                                        hintRegion.bounds.maxX -
                                        hintRegion.bounds.minX +
                                        1
                                    }
                                    height={
                                        hintRegion.bounds.maxY -
                                        hintRegion.bounds.minY +
                                        1
                                    }
                                    stroke="#f59e0b"
                                    strokeWidth={4 / actualScale}
                                    dash={[10 / actualScale, 6 / actualScale]}
                                    fill="rgba(245,158,11,0.12)"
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

            <div className="absolute right-3 bottom-3 flex items-center gap-1 rounded-2xl bg-slate-900/75 p-1.5 text-white shadow-lg backdrop-blur-sm">
                <button
                    type="button"
                    onClick={() => zoomFromCenter(1 / 1.25)}
                    disabled={view.zoom <= 0.25}
                    aria-label={zoomOutLabel}
                    className="grid size-11 place-items-center rounded-xl hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-40 motion-safe:transition motion-safe:active:scale-95"
                >
                    <Minus className="size-5" aria-hidden="true" />
                </button>
                <output
                    aria-live="polite"
                    aria-label={zoomLabel}
                    className="min-w-16 text-center text-sm font-black tabular-nums"
                >
                    {zoomPercent}%
                </output>
                <button
                    type="button"
                    onClick={() => zoomFromCenter(1.25)}
                    disabled={view.zoom >= 16}
                    aria-label={zoomInLabel}
                    className="grid size-11 place-items-center rounded-xl hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-40 motion-safe:transition motion-safe:active:scale-95"
                >
                    <Plus className="size-5" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={resetView}
                    aria-label={resetViewLabel}
                    className="grid size-11 place-items-center rounded-xl hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-safe:transition motion-safe:active:scale-95"
                >
                    <Maximize2 className="size-5" aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}
