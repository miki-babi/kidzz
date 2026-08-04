import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Point, TracingRound, TracingStroke } from '@/types/tracing';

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
    round: TracingRound,
    hitRadius: number = DEFAULT_HIT_RADIUS,
) {
    const [strokeIndex, setStrokeIndex] = useState(0);
    const [waypointIndex, setWaypointIndex] = useState(0);
    const [completedStrokeIds, setCompletedStrokeIds] = useState<string[]>([]);

    useEffect(() => {
        setStrokeIndex(0);
        setWaypointIndex(0);
        setCompletedStrokeIds([]);
    }, [round.id]);

    const activeStroke: TracingStroke | null =
        round.strokes[strokeIndex] ?? null;
    const isComplete = completedStrokeIds.length >= round.strokes.length;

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

    const resetProgress = useCallback((): void => {
        setStrokeIndex(0);
        setWaypointIndex(0);
        setCompletedStrokeIds([]);
    }, []);

    /** Clears partial progress on the current stroke only (keeps completed strokes). */
    const resetActiveStrokeProgress = useCallback((): void => {
        setWaypointIndex(0);
    }, []);

    return {
        strokeIndex,
        waypointIndex,
        completedStrokeIds,
        isComplete,
        activeStroke,
        activeStrokeId: activeStroke?.id ?? null,
        nextWaypoint,
        tryHit,
        resetProgress,
        resetActiveStrokeProgress,
    };
}
