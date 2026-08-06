import { useCallback, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { Point, TracingBuilderRound, TracingStroke } from '@/types/tracing';
import { waypointsToPath } from '@/types/tracing';
import type { TracingBuilderTool } from '@/lib/tracing/builder-store';

type BuilderCanvasProps = {
    round: TracingBuilderRound | null;
    activeStroke: TracingStroke | null;
    selectedWaypointIndex: number | null;
    tool: TracingBuilderTool;
    onAddWaypoint: (point: Point) => void;
    onSelectWaypoint: (index: number) => void;
    onMoveWaypoint: (index: number, point: Point) => void;
};

function clientToViewBox(
    svg: SVGSVGElement,
    clientX: number,
    clientY: number,
): Point {
    const point = svg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    const local = point.matrixTransform(svg.getScreenCTM()?.inverse());

    return {
        x: Math.min(100, Math.max(0, local.x)),
        y: Math.min(100, Math.max(0, local.y)),
    };
}

export function TracingBuilderCanvas({
    round,
    activeStroke,
    selectedWaypointIndex,
    tool,
    onAddWaypoint,
    onSelectWaypoint,
    onMoveWaypoint,
}: BuilderCanvasProps) {
    const svgRef = useRef<SVGSVGElement>(null);
    const [draggingIndex, setDraggingIndex] = useState<number | null>(null);

    const onPointerDown = useCallback(
        (event: ReactPointerEvent<SVGSVGElement>) => {
            if (!svgRef.current || !round || tool === 'pan') {
                return;
            }

            const target = event.target as Element;
            const waypointAttr = target.getAttribute('data-waypoint-index');

            if (waypointAttr !== null) {
                const index = Number(waypointAttr);
                onSelectWaypoint(index);
                setDraggingIndex(index);
                event.currentTarget.setPointerCapture(event.pointerId);

                return;
            }

            if (tool !== 'place' || !activeStroke) {
                return;
            }

            const point = clientToViewBox(
                svgRef.current,
                event.clientX,
                event.clientY,
            );
            onAddWaypoint(point);
        },
        [activeStroke, onAddWaypoint, onSelectWaypoint, round, tool],
    );

    const onPointerMove = useCallback(
        (event: ReactPointerEvent<SVGSVGElement>) => {
            if (
                draggingIndex === null ||
                !svgRef.current ||
                !activeStroke ||
                tool === 'pan'
            ) {
                return;
            }

            const point = clientToViewBox(
                svgRef.current,
                event.clientX,
                event.clientY,
            );
            onMoveWaypoint(draggingIndex, point);
        },
        [activeStroke, draggingIndex, onMoveWaypoint, tool],
    );

    const onPointerUp = useCallback(
        (event: ReactPointerEvent<SVGSVGElement>) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                event.currentTarget.releasePointerCapture(event.pointerId);
            }

            setDraggingIndex(null);
        },
        [],
    );

    if (!round) {
        return (
            <div className="flex h-full min-h-[320px] items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 text-sm text-muted-foreground">
                Add a round to start editing.
            </div>
        );
    }

    return (
        <div className="relative h-full min-h-[320px] overflow-hidden rounded-xl border border-border bg-white">
            <svg
                ref={svgRef}
                viewBox="0 0 100 100"
                className="h-full w-full touch-none select-none"
                role="img"
                aria-label={`Edit tracing for ${round.label}`}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
            >
                <rect x={0} y={0} width={100} height={100} fill="#f8fafc" />

                {round.previewArtworkUrl ? (
                    <image
                        href={round.previewArtworkUrl}
                        x={0}
                        y={0}
                        width={100}
                        height={100}
                        preserveAspectRatio="xMidYMid meet"
                    />
                ) : (
                    <text
                        x={50}
                        y={50}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize={4}
                        fill="#94a3b8"
                    >
                        Upload artwork for this round
                    </text>
                )}

                {round.strokes.map((stroke) => {
                    const isActive = stroke.id === activeStroke?.id;
                    const path = waypointsToPath(stroke.waypoints);

                    if (!path) {
                        return null;
                    }

                    return (
                        <path
                            key={stroke.id}
                            d={path}
                            fill="none"
                            stroke={isActive ? '#2563eb' : '#94a3b8'}
                            strokeWidth={
                                isActive
                                    ? stroke.width * 0.35
                                    : stroke.width * 0.25
                            }
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            opacity={isActive ? 0.9 : 0.45}
                        />
                    );
                })}

                {activeStroke?.waypoints.map((point, index) => {
                    const selected = selectedWaypointIndex === index;

                    return (
                        <circle
                            key={`${activeStroke.id}-${index}`}
                            data-waypoint-index={index}
                            cx={point.x}
                            cy={point.y}
                            r={selected ? 2.4 : 1.8}
                            fill={selected ? '#16a34a' : '#22c55e'}
                            stroke="#14532d"
                            strokeWidth={0.4}
                            className="cursor-pointer"
                        />
                    );
                })}
            </svg>
        </div>
    );
}
