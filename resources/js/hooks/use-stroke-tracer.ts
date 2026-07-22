import { useCallback, useMemo, useState } from 'react';
import type { Glyph, Point } from '@/data/glyphs/trace-glyphs';

const DEFAULT_HIT_RADIUS = 12;

function distance(a: Point, b: Point): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;

    return Math.hypot(dx, dy);
}

export type StrokeTracerState = {
    strokeIndex: number;
    waypointIndex: number;
    completedStrokeIds: string[];
    isComplete: boolean;
    activeStrokeId: string | null;
    nextWaypoint: Point | null;
};

export function useStrokeTracer(
    glyph: Glyph,
    hitRadius: number = DEFAULT_HIT_RADIUS,
) {
    const [strokeIndex, setStrokeIndex] = useState(0);
    const [waypointIndex, setWaypointIndex] = useState(0);
    const [completedStrokeIds, setCompletedStrokeIds] = useState<string[]>([]);
    const [trackedGlyphId, setTrackedGlyphId] = useState(glyph.id);

    if (glyph.id !== trackedGlyphId) {
        setTrackedGlyphId(glyph.id);
        setStrokeIndex(0);
        setWaypointIndex(0);
        setCompletedStrokeIds([]);
    }

    const activeStroke = glyph.strokes[strokeIndex] ?? null;
    const isComplete = completedStrokeIds.length >= glyph.strokes.length;

    const nextWaypoint = useMemo(() => {
        if (!activeStroke || isComplete) {
            return null;
        }

        return activeStroke.waypoints[waypointIndex] ?? null;
    }, [activeStroke, waypointIndex, isComplete]);

    const tryHit = useCallback(
        (point: Point): boolean => {
            if (!activeStroke || isComplete || !nextWaypoint) {
                return false;
            }

            if (distance(point, nextWaypoint) > hitRadius) {
                return false;
            }

            const isLastWaypoint =
                waypointIndex >= activeStroke.waypoints.length - 1;

            if (!isLastWaypoint) {
                setWaypointIndex((index) => index + 1);

                return true;
            }

            const nextStrokeIndex = strokeIndex + 1;
            setCompletedStrokeIds((ids) =>
                ids.includes(activeStroke.id)
                    ? ids
                    : [...ids, activeStroke.id],
            );
            setStrokeIndex(nextStrokeIndex);
            setWaypointIndex(0);

            return true;
        },
        [
            activeStroke,
            hitRadius,
            isComplete,
            nextWaypoint,
            strokeIndex,
            waypointIndex,
        ],
    );

    const state: StrokeTracerState = {
        strokeIndex,
        waypointIndex,
        completedStrokeIds,
        isComplete,
        activeStrokeId: activeStroke?.id ?? null,
        nextWaypoint,
    };

    return {
        ...state,
        activeStroke,
        tryHit,
    };
}
