import { describe, expect, it } from 'vitest';
import { createTracingBuilderStore } from '@/lib/tracing/builder-store';
import type { TracingBuilderDraft } from '@/types/tracing';

function createDraft(): TracingBuilderDraft {
    return {
        id: 1,
        version: 1,
        revision: 1,
        state: 'draft',
        settings: { hitRadius: 12 },
        rounds: [
            {
                id: 'round_a',
                label: 'ሀ',
                sortOrder: 0,
                width: null,
                height: null,
                originalArtworkUrl: null,
                previewArtworkUrl: null,
                thumbnailUrl: null,
                originalArtworkPath: null,
                previewArtworkPath: null,
                thumbnailPath: null,
                strokes: [
                    {
                        id: 'stroke_1',
                        width: 9,
                        waypoints: [
                            { x: 10, y: 10 },
                            { x: 20, y: 20 },
                        ],
                    },
                    {
                        id: 'stroke_2',
                        width: 9,
                        waypoints: [
                            { x: 30, y: 10 },
                            { x: 40, y: 40 },
                            { x: 50, y: 10 },
                        ],
                    },
                ],
            },
        ],
    };
}

describe('tracing builder store', () => {
    it('activates a stroke from the sidebar and clears the waypoint selection', () => {
        const store = createTracingBuilderStore(createDraft());

        store.getState().setSelectedWaypoint(1);

        expect(store.getState().activeStrokeId).toBe('stroke_1');
        expect(store.getState().selectedWaypointIndex).toBe(1);

        // Mirrors Strokes sidebar card click → setActiveStroke
        store.getState().setActiveStroke('stroke_2');

        expect(store.getState().activeStrokeId).toBe('stroke_2');
        expect(store.getState().selectedWaypointIndex).toBeNull();
    });
});
