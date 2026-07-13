import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { Glyph, Point } from '@/data/glyphs/trace-glyphs';
import { useStrokeTracer } from '@/hooks/use-stroke-tracer';

type TraceCanvasProps = {
    glyph: Glyph;
    disabled?: boolean;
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
    glyph,
    disabled = false,
    onLetterComplete,
}: TraceCanvasProps) {
    const svgRef = useRef<SVGSVGElement>(null);
    const [drawing, setDrawing] = useState(false);
    const [cursor, setCursor] = useState<Point | null>(null);
    const notifiedRef = useRef(false);

    const {
        activeStroke,
        completedStrokeIds,
        isComplete,
        waypointIndex,
        tryHit,
    } = useStrokeTracer(glyph);

    useEffect(() => {
        notifiedRef.current = false;
    }, [glyph.id]);

    useEffect(() => {
        if (!isComplete || notifiedRef.current) {
            return;
        }

        notifiedRef.current = true;
        onLetterComplete?.();
    }, [isComplete, onLetterComplete]);

    const onPointerDown = useCallback(
        (event: ReactPointerEvent<SVGSVGElement>) => {
            if (disabled || isComplete || !svgRef.current) {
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
        [disabled, isComplete, tryHit],
    );

    const onPointerMove = useCallback(
        (event: ReactPointerEvent<SVGSVGElement>) => {
            if (!drawing || disabled || isComplete || !svgRef.current) {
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
        [drawing, disabled, isComplete, tryHit],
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

    const [vbX, vbY, vbW, vbH] = glyph.viewBox;

    return (
        <svg
            ref={svgRef}
            viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
            className="h-full w-full touch-none select-none"
            role="img"
            aria-label={`Trace the letter ${glyph.label}`}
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

            {glyph.strokes.map((stroke) => (
                <path
                    key={`outline-${stroke.id}`}
                    d={stroke.path}
                    fill="none"
                    stroke="#9CA3AF"
                    strokeWidth={stroke.width}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={0.35}
                />
            ))}

            {glyph.strokes.map((stroke) => {
                if (!completedStrokeIds.includes(stroke.id)) {
                    return null;
                }

                return (
                    <path
                        key={`done-${stroke.id}`}
                        d={stroke.path}
                        fill="none"
                        stroke="#4B5563"
                        strokeWidth={stroke.width}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                );
            })}

            {activeStroke && waypointIndex > 0 && (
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

            {activeStroke &&
                !isComplete &&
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
