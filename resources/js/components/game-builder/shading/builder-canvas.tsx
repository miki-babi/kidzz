import { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minus, Plus } from 'lucide-react';
import {
    Circle,
    Image as KonvaImage,
    Layer,
    Line,
    Rect,
    Stage,
} from 'react-konva';
import type Konva from 'konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import { useStore } from 'zustand';
import {
    clampPointToCanvas,
    generateMaskWithFallback,
    simplifyPolyline,
} from '@/lib/shading';
import type { ShadingBuilderState } from '@/lib/shading/builder-store';
import type { Point, StrokeCommand } from '@/types/shading';
import type { StoreApi } from 'zustand/vanilla';

type BuilderCanvasProps = {
    store: StoreApi<ShadingBuilderState>;
    artworkUrl: string;
    width: number;
    height: number;
};

type ActiveStroke = StrokeCommand & {
    regionKey: string;
};

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 16;

function flattenPoints(points: Point[]): number[] {
    return points.flatMap((point) => [point.x, point.y]);
}

function pointerInNative(
    stage: Konva.Stage,
    width: number,
    height: number,
): Point | null {
    const pointer = stage.getPointerPosition();

    if (!pointer) {
        return null;
    }

    return clampPointToCanvas(
        {
            x: (pointer.x - stage.x()) / stage.scaleX(),
            y: (pointer.y - stage.y()) / stage.scaleY(),
        },
        width,
        height,
    );
}

export default function BuilderCanvas({
    store,
    artworkUrl,
    width,
    height,
}: BuilderCanvasProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<Konva.Stage>(null);
    const viewInitializedRef = useRef(false);
    const [viewport, setViewport] = useState({ width: 640, height: 480 });
    const [artwork, setArtwork] = useState<HTMLImageElement | null>(null);
    const [activeStroke, setActiveStroke] = useState<ActiveStroke | null>(null);
    const [draftPolygon, setDraftPolygon] = useState<Point[]>([]);
    const [isPanning, setIsPanning] = useState(false);
    const [spacePressed, setSpacePressed] = useState(false);
    const [brushSize, setBrushSize] = useState(16);
    const [view, setView] = useState({ x: 0, y: 0, scale: 1 });
    const [hoverPoint, setHoverPoint] = useState<Point | null>(null);

    const regions = useStore(store, (state) => state.regions);
    const tool = useStore(store, (state) => state.tool);
    const selectedRegionKey = useStore(
        store,
        (state) => state.selectedRegionKey,
    );
    const settings = useStore(store, (state) => state.settings);
    const overlaps = useStore(store, (state) => state.overlaps);
    const overlappingRegionKeys = useMemo(
        () =>
            new Set(
                overlaps.flatMap((overlap) => [
                    overlap.regionA,
                    overlap.regionB,
                ]),
            ),
        [overlaps],
    );
    const selectedRegion = useMemo(
        () => regions.find((region) => region.key === selectedRegionKey),
        [regions, selectedRegionKey],
    );

    useEffect(() => {
        setBrushSize(settings.defaultBrushSize);
    }, [settings.defaultBrushSize]);

    useEffect(() => {
        const image = new Image();
        image.decoding = 'async';
        image.onload = () => setArtwork(image);
        image.src = artworkUrl;

        return () => {
            image.onload = null;
        };
    }, [artworkUrl]);

    useEffect(() => {
        const container = containerRef.current;

        if (!container) {
            return;
        }

        const resize = (): void => {
            setViewport({
                width: Math.max(320, container.clientWidth),
                height: Math.max(320, container.clientHeight),
            });
        };
        const observer = new ResizeObserver(resize);
        observer.observe(container);
        resize();

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const fitScale = Math.min(
            viewport.width / width,
            viewport.height / height,
            1,
        );

        if (!viewInitializedRef.current) {
            viewInitializedRef.current = true;
            setView({
                x: (viewport.width - width * fitScale) / 2,
                y: (viewport.height - height * fitScale) / 2,
                scale: fitScale,
            });
        }
    }, [height, viewport.height, viewport.width, width]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent): void => {
            if (
                event.code === 'Space' &&
                !(event.target instanceof HTMLInputElement) &&
                !(event.target instanceof HTMLTextAreaElement)
            ) {
                event.preventDefault();
                setSpacePressed(true);
            }
        };
        const onKeyUp = (event: KeyboardEvent): void => {
            if (event.code === 'Space') {
                setSpacePressed(false);
            }
        };

        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);

        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
        };
    }, []);

    useEffect(() => {
        if (regions.every((region) => region.commands.length === 0)) {
            store.getState().setOverlaps([]);

            return;
        }

        let cancelled = false;
        const timeout = window.setTimeout(() => {
            void generateMaskWithFallback(
                width,
                height,
                regions.map((region) => ({
                    key: region.key,
                    maskColor: region.maskColor,
                    commands: region.commands,
                })),
            ).then((result) => {
                if (!cancelled) {
                    store.getState().setOverlaps(result.overlaps);
                }
            });
        }, 250);

        return () => {
            cancelled = true;
            window.clearTimeout(timeout);
        };
    }, [height, regions, store, width]);

    const finishStroke = (): void => {
        if (!activeStroke) {
            return;
        }

        if (activeStroke.points.length > 0) {
            store.getState().addCommand(activeStroke.regionKey, {
                type: activeStroke.type,
                brushSize: activeStroke.brushSize,
                points: simplifyPolyline(activeStroke.points),
            });
        }

        setActiveStroke(null);
    };

    const onPointerDown = (event: KonvaEventObject<PointerEvent>): void => {
        const stage = stageRef.current;

        if (!stage) {
            return;
        }

        const isPanGesture =
            tool === 'pan' ||
            spacePressed ||
            event.evt.button === 1 ||
            event.evt.button === 2;

        if (isPanGesture) {
            setIsPanning(true);
            stage.draggable(true);
            stage.startDrag();

            return;
        }

        if (!selectedRegion) {
            return;
        }

        const point = pointerInNative(stage, width, height);

        if (!point) {
            return;
        }

        if (tool === 'polygon') {
            setDraftPolygon((points) => [...points, point]);

            return;
        }

        if (tool === 'brush' || tool === 'eraser') {
            setActiveStroke({
                regionKey: selectedRegion.key,
                type: tool === 'eraser' ? 'erase' : 'paint',
                brushSize,
                points: [point],
            });
        }
    };

    const onPointerMove = (): void => {
        const stage = stageRef.current;

        if (!stage) {
            return;
        }

        const point = pointerInNative(stage, width, height);

        if (tool === 'brush' || tool === 'eraser') {
            setHoverPoint(point);
        }

        if (!activeStroke || !point) {
            return;
        }

        setActiveStroke((stroke) =>
            stroke
                ? {
                      ...stroke,
                      points: [...stroke.points, point],
                  }
                : null,
        );
    };

    const onPointerLeave = (): void => {
        setHoverPoint(null);
        finishStroke();
    };

    const finishPolygon = (): void => {
        if (!selectedRegion || draftPolygon.length < 3) {
            return;
        }

        store.getState().addCommand(selectedRegion.key, {
            type: 'polygon',
            points: draftPolygon,
        });
        setDraftPolygon([]);
    };

    const onWheel = (event: KonvaEventObject<WheelEvent>): void => {
        event.evt.preventDefault();
        const stage = stageRef.current;
        const pointer = stage?.getPointerPosition();

        if (!stage || !pointer) {
            return;
        }

        const oldScale = stage.scaleX();
        const native = {
            x: (pointer.x - stage.x()) / oldScale,
            y: (pointer.y - stage.y()) / oldScale,
        };
        const direction = event.evt.deltaY > 0 ? -1 : 1;
        const nextScale = Math.min(
            MAX_ZOOM,
            Math.max(
                MIN_ZOOM,
                direction > 0 ? oldScale * 1.08 : oldScale / 1.08,
            ),
        );

        const nextView = {
            x: pointer.x - native.x * nextScale,
            y: pointer.y - native.y * nextScale,
            scale: nextScale,
        };
        setView(nextView);
        stage.scale({ x: nextScale, y: nextScale });
        stage.position(nextView);
        stage.batchDraw();
    };

    return (
        <div
            ref={containerRef}
            className="relative h-full min-h-80 overflow-hidden rounded-xl border border-border bg-[radial-gradient(circle_at_center,var(--color-muted)_1px,transparent_1px)] bg-size-[20px_20px]"
            aria-label="Region drawing canvas"
        >
            <div className="absolute top-3 left-3 z-10 flex items-center gap-2 rounded-lg border border-border bg-background/95 p-2 shadow-sm backdrop-blur">
                <label className="text-xs font-medium" htmlFor="brush-size">
                    Brush
                </label>
                <select
                    id="brush-size"
                    value={brushSize}
                    onChange={(event) =>
                        setBrushSize(Number(event.target.value))
                    }
                    className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                >
                    {settings.brushSizes.map((size) => (
                        <option key={size} value={size}>
                            {size}px
                        </option>
                    ))}
                </select>
                {draftPolygon.length > 0 && (
                    <>
                        <button
                            type="button"
                            className="h-9 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground disabled:opacity-50"
                            onClick={finishPolygon}
                            disabled={draftPolygon.length < 3}
                        >
                            Close polygon
                        </button>
                        <button
                            type="button"
                            className="h-9 rounded-md border border-input bg-background px-3 text-xs font-medium"
                            onClick={() => setDraftPolygon([])}
                        >
                            Cancel
                        </button>
                    </>
                )}
            </div>

            <div className="absolute right-3 bottom-3 z-10 flex items-center gap-1 rounded-lg border border-border bg-background/95 p-1.5 shadow-sm backdrop-blur">
                <button
                    type="button"
                    className="grid size-9 place-items-center rounded-md hover:bg-muted disabled:opacity-40"
                    aria-label="Zoom out"
                    disabled={view.scale <= MIN_ZOOM}
                    onClick={() =>
                        setView((current) => ({
                            ...current,
                            scale: Math.max(MIN_ZOOM, current.scale / 1.25),
                        }))
                    }
                >
                    <Minus className="size-4" />
                </button>
                <output className="min-w-14 text-center text-xs font-semibold tabular-nums">
                    {Math.round(view.scale * 100)}%
                </output>
                <button
                    type="button"
                    className="grid size-9 place-items-center rounded-md hover:bg-muted disabled:opacity-40"
                    aria-label="Zoom in"
                    disabled={view.scale >= MAX_ZOOM}
                    onClick={() =>
                        setView((current) => ({
                            ...current,
                            scale: Math.min(MAX_ZOOM, current.scale * 1.25),
                        }))
                    }
                >
                    <Plus className="size-4" />
                </button>
                <button
                    type="button"
                    className="grid size-9 place-items-center rounded-md hover:bg-muted"
                    aria-label="Fit artwork to view"
                    onClick={() => {
                        const scale = Math.min(
                            viewport.width / width,
                            viewport.height / height,
                            1,
                        );
                        setView({
                            x: (viewport.width - width * scale) / 2,
                            y: (viewport.height - height * scale) / 2,
                            scale,
                        });
                    }}
                >
                    <Maximize2 className="size-4" />
                </button>
            </div>

            <Stage
                ref={stageRef}
                width={viewport.width}
                height={viewport.height}
                x={view.x}
                y={view.y}
                scaleX={view.scale}
                scaleY={view.scale}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={finishStroke}
                onPointerLeave={onPointerLeave}
                onDblClick={finishPolygon}
                onWheel={onWheel}
                onDragEnd={() => {
                    const stage = stageRef.current;

                    if (stage) {
                        setView((current) => ({
                            ...current,
                            x: stage.x(),
                            y: stage.y(),
                        }));
                    }

                    setIsPanning(false);
                    stage?.draggable(false);
                }}
                style={{
                    cursor:
                        isPanning || tool === 'pan' || spacePressed
                            ? 'grab'
                            : tool === 'select'
                              ? 'default'
                              : 'crosshair',
                    touchAction: 'none',
                }}
            >
                <Layer listening={false}>
                    <Rect
                        width={width}
                        height={height}
                        fill="#ffffff"
                        shadowColor="#000000"
                        shadowBlur={10}
                        shadowOpacity={0.12}
                    />
                    {artwork && (
                        <KonvaImage
                            image={artwork}
                            width={width}
                            height={height}
                        />
                    )}
                </Layer>

                <Layer>
                    {regions.flatMap((region) =>
                        region.commands.map((command, commandIndex) => {
                            const selected = region.key === selectedRegionKey;

                            if (command.type === 'polygon') {
                                return (
                                    <Line
                                        key={`${region.key}-${commandIndex}`}
                                        points={flattenPoints(command.points)}
                                        closed
                                        fill={`${region.maskColor}55`}
                                        stroke={
                                            overlappingRegionKeys.has(
                                                region.key,
                                            )
                                                ? '#dc2626'
                                                : selected
                                                  ? '#2563eb'
                                                  : region.maskColor
                                        }
                                        strokeWidth={
                                            selected ||
                                            overlappingRegionKeys.has(
                                                region.key,
                                            )
                                                ? 3
                                                : 1
                                        }
                                    />
                                );
                            }

                            return (
                                <Line
                                    key={`${region.key}-${commandIndex}`}
                                    points={flattenPoints(command.points)}
                                    stroke={
                                        overlappingRegionKeys.has(region.key)
                                            ? '#dc2626'
                                            : region.maskColor
                                    }
                                    strokeWidth={command.brushSize}
                                    lineCap="round"
                                    lineJoin="round"
                                    opacity={0.45}
                                    globalCompositeOperation={
                                        command.type === 'erase'
                                            ? 'destination-out'
                                            : 'source-over'
                                    }
                                />
                            );
                        }),
                    )}

                    {selectedRegion?.commands.flatMap(
                        (command, commandIndex) =>
                            command.type === 'polygon'
                                ? command.points.map((point, pointIndex) => (
                                      <Circle
                                          key={`${selectedRegion.key}-${commandIndex}-${pointIndex}`}
                                          x={point.x}
                                          y={point.y}
                                          radius={
                                              7 / Math.max(view.scale, 0.25)
                                          }
                                          fill="#ffffff"
                                          stroke="#2563eb"
                                          strokeWidth={
                                              2 / Math.max(view.scale, 0.25)
                                          }
                                          draggable={tool === 'select'}
                                          onDragEnd={(event) =>
                                              store
                                                  .getState()
                                                  .updatePolygonPoint(
                                                      selectedRegion.key,
                                                      commandIndex,
                                                      pointIndex,
                                                      clampPointToCanvas(
                                                          {
                                                              x: event.target.x(),
                                                              y: event.target.y(),
                                                          },
                                                          width,
                                                          height,
                                                      ),
                                                  )
                                          }
                                      />
                                  ))
                                : [],
                    )}

                    {draftPolygon.length > 0 && (
                        <Line
                            points={flattenPoints(draftPolygon)}
                            stroke="#2563eb"
                            strokeWidth={3}
                            dash={[8, 6]}
                            closed={draftPolygon.length >= 3}
                            fill="#2563eb22"
                        />
                    )}

                    {activeStroke && (
                        <Line
                            points={flattenPoints(activeStroke.points)}
                            stroke={selectedRegion?.maskColor ?? '#2563eb'}
                            strokeWidth={activeStroke.brushSize}
                            lineCap="round"
                            lineJoin="round"
                            opacity={0.55}
                            globalCompositeOperation={
                                activeStroke.type === 'erase'
                                    ? 'destination-out'
                                    : 'source-over'
                            }
                        />
                    )}
                </Layer>

                {(tool === 'brush' || tool === 'eraser') &&
                    selectedRegion &&
                    hoverPoint &&
                    !isPanning &&
                    !spacePressed && (
                        <Layer listening={false}>
                            <Circle
                                x={hoverPoint.x}
                                y={hoverPoint.y}
                                radius={brushSize / 2}
                                stroke="#ffffff"
                                strokeWidth={4 / Math.max(view.scale, 0.25)}
                                opacity={0.9}
                            />
                            <Circle
                                x={hoverPoint.x}
                                y={hoverPoint.y}
                                radius={brushSize / 2}
                                stroke={
                                    tool === 'eraser' ? '#dc2626' : '#2563eb'
                                }
                                strokeWidth={2 / Math.max(view.scale, 0.25)}
                            />
                        </Layer>
                    )}
            </Stage>
        </div>
    );
}
