import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { useHintHandImage } from '@/hooks/use-hint-hand-image';
import { useStrokeTracer } from '@/hooks/use-stroke-tracer';
import {
    createHintDemoController,
    ghostPolylinePoints,
} from '@/lib/hint-demo';
import {
    HINT_HAND,
    markHintHandImageFailed,
    markHintHandImageLoaded,
    svgHandTopLeft,
} from '@/lib/hint-hand';
import type { Point, TracingRound } from '@/types/tracing';
import { waypointsToPath } from '@/types/tracing';

type TraceCanvasProps = {
    round: TracingRound;
    hitRadius?: number;
    disabled?: boolean;
    demoPlaying?: boolean;
    onDemoComplete?: () => void;
    onLetterComplete?: () => void;
};

function clientToSvgPoint(
    svg: SVGSVGElement,
    clientX: number,
    clientY: number,
): Point {
    const point = svg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    const local = point.matrixTransform(svg.getScreenCTM()?.inverse());

    return { x: local.x, y: local.y };
}

export function TraceCanvas({
    round,
    hitRadius = 12,
    disabled = false,
    demoPlaying = false,
    onDemoComplete,
    onLetterComplete,
}: TraceCanvasProps) {
    const svgRef = useRef<SVGSVGElement>(null);
    const [drawing, setDrawing] = useState(false);
    const [cursor, setCursor] = useState<Point | null>(null);
    const [ghostCount, setGhostCount] = useState(0);
    const [ghostCursor, setGhostCursor] = useState<Point | null>(null);
    const notifiedRef = useRef(false);
    const onDemoCompleteRef = useRef(onDemoComplete);
    onDemoCompleteRef.current = onDemoComplete;
    const useHandImage = useHintHandImage();

    const {
        activeStroke,
        completedStrokeIds,
        isComplete,
        waypointIndex,
        tryHit,
        resetActiveStrokeProgress,
    } = useStrokeTracer(round, hitRadius);

    useEffect(() => {
        notifiedRef.current = false;
    }, [round.id]);

    useEffect(() => {
        if (!isComplete || notifiedRef.current || demoPlaying) {
            return;
        }

        notifiedRef.current = true;
        onLetterComplete?.();
    }, [isComplete, onLetterComplete, demoPlaying]);

    useEffect(() => {
        if (!demoPlaying) {
            return;
        }

        if (!activeStroke || activeStroke.waypoints.length === 0) {
            onDemoCompleteRef.current?.();

            return;
        }

        const controller = createHintDemoController();
        let cancelled = false;
        const waypoints = activeStroke.waypoints;
        const durationMs = Math.min(2200, 400 + waypoints.length * 120);

        void (async () => {
            resetActiveStrokeProgress();
            setGhostCount(1);
            setGhostCursor(waypoints[0] ?? null);

            const move = controller.tween({
                durationMs,
                onUpdate: (progress) => {
                    if (cancelled) {
                        return;
                    }

                    const index = Math.max(
                        1,
                        Math.ceil(progress * waypoints.length),
                    );
                    setGhostCount(index);
                    setGhostCursor(
                        waypoints[Math.min(index, waypoints.length) - 1] ?? null,
                    );
                },
            });
            await move.finished;

            if (cancelled) {
                return;
            }

            await controller.wait(350).finished;

            if (cancelled) {
                return;
            }

            setGhostCount(0);
            setGhostCursor(null);
            resetActiveStrokeProgress();
            onDemoCompleteRef.current?.();
        })();

        return () => {
            cancelled = true;
            controller.cancelAll();
            setGhostCount(0);
            setGhostCursor(null);
        };
    }, [demoPlaying, activeStroke, resetActiveStrokeProgress]);

    const inputDisabled = disabled || demoPlaying;

    const onPointerDown = useCallback(
        (event: ReactPointerEvent<SVGSVGElement>) => {
            if (inputDisabled || isComplete || !svgRef.current) {
                return;
            }

            event.currentTarget.setPointerCapture(event.pointerId);
            setDrawing(true);
            const point = clientToSvgPoint(
                svgRef.current,
                event.clientX,
                event.clientY,
            );
            setCursor(point);
            tryHit(point);
        },
        [inputDisabled, isComplete, tryHit],
    );

    const onPointerMove = useCallback(
        (event: ReactPointerEvent<SVGSVGElement>) => {
            if (!drawing || inputDisabled || isComplete || !svgRef.current) {
                return;
            }

            const point = clientToSvgPoint(
                svgRef.current,
                event.clientX,
                event.clientY,
            );
            setCursor(point);
            tryHit(point);
        },
        [drawing, inputDisabled, isComplete, tryHit],
    );

    const onPointerUp = useCallback(
        (event: ReactPointerEvent<SVGSVGElement>) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                event.currentTarget.releasePointerCapture(event.pointerId);
            }

            setDrawing(false);
        },
        [],
    );

    const [vbX, vbY, vbW, vbH] = round.viewBox;
    const ghostPoints =
        activeStroke && ghostCount > 0
            ? ghostPolylinePoints(activeStroke.waypoints, ghostCount)
            : '';
    const ghostHandTopLeft =
        ghostCursor && demoPlaying
            ? svgHandTopLeft(ghostCursor, useHandImage)
            : null;

    return (
        <svg
            ref={svgRef}
            viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
            className="h-full w-full touch-none select-none"
            role="img"
            aria-label={`Trace ${round.label}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
        >
            <rect
                x={vbX}
                y={vbY}
                width={vbW}
                height={vbH}
                rx={8}
                fill="#ffffff"
            />

            {round.artworkUrl ? (
                <image
                    href={round.artworkUrl}
                    x={vbX}
                    y={vbY}
                    width={vbW}
                    height={vbH}
                    preserveAspectRatio="xMidYMid meet"
                    opacity={0.9}
                />
            ) : null}

            {round.strokes.map((stroke) => {
                const path = waypointsToPath(stroke.waypoints);

                if (!path) {
                    return null;
                }

                return (
                    <path
                        key={`outline-${stroke.id}`}
                        d={path}
                        fill="none"
                        stroke="#9CA3AF"
                        strokeWidth={stroke.width}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={0.35}
                    />
                );
            })}

            {round.strokes.map((stroke) => {
                if (!completedStrokeIds.includes(stroke.id)) {
                    return null;
                }

                const path = waypointsToPath(stroke.waypoints);

                if (!path) {
                    return null;
                }

                return (
                    <path
                        key={`done-${stroke.id}`}
                        d={path}
                        fill="none"
                        stroke="#4B5563"
                        strokeWidth={stroke.width}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                );
            })}

            {activeStroke && waypointIndex > 0 && !demoPlaying && (
                <polyline
                    points={activeStroke.waypoints
                        .slice(0, waypointIndex)
                        .map((point) => `${point.x},${point.y}`)
                        .join(' ')}
                    fill="none"
                    stroke="#4B5563"
                    strokeWidth={activeStroke.width}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            )}

            {ghostPoints && activeStroke && (
                <polyline
                    points={ghostPoints}
                    fill="none"
                    stroke="#58CC02"
                    strokeWidth={activeStroke.width}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={0.85}
                />
            )}

            {activeStroke &&
                !isComplete &&
                !demoPlaying &&
                activeStroke.waypoints.map((point, index) => {
                    const done = index < waypointIndex;
                    const next = index === waypointIndex;

                    return (
                        <circle
                            key={`${activeStroke.id}-wp-${index}`}
                            cx={point.x}
                            cy={point.y}
                            r={next ? 3.2 : 2.4}
                            fill={done || next ? '#22C55E' : '#86EFAC'}
                            opacity={done ? 0.35 : 1}
                        />
                    );
                })}

            {ghostHandTopLeft && useHandImage && (
                <image
                    href={HINT_HAND.src}
                    x={ghostHandTopLeft.x}
                    y={ghostHandTopLeft.y}
                    width={HINT_HAND.svgSize}
                    height={HINT_HAND.svgSize}
                    preserveAspectRatio="xMidYMid meet"
                    aria-hidden="true"
                    onLoad={() => {
                        markHintHandImageLoaded();
                    }}
                    onError={() => {
                        markHintHandImageFailed();
                    }}
                />
            )}

            {ghostHandTopLeft && !useHandImage && (
                <g
                    transform={`translate(${ghostHandTopLeft.x} ${ghostHandTopLeft.y})`}
                >
                    <text fontSize="18" aria-hidden>
                        {HINT_HAND.emoji}
                    </text>
                </g>
            )}

            {cursor && drawing && (
                <g transform={`translate(${cursor.x - 4} ${cursor.y - 14})`}>
                    <text fontSize="18" aria-hidden>
                        ✏️
                    </text>
                </g>
            )}
        </svg>
    );
}
