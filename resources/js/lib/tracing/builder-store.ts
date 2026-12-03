import { createStore } from 'zustand/vanilla';
import type {
    Point,
    TracingBuilderDraft,
    TracingBuilderRound,
    TracingStroke,
} from '@/types/tracing';
import { createRoundId, createStrokeId } from '@/types/tracing';

export type TracingBuilderTool = 'place' | 'select' | 'pan';

type TracingBuilderState = {
    draft: TracingBuilderDraft;
    activeRoundId: string | null;
    activeStrokeId: string | null;
    selectedWaypointIndex: number | null;
    tool: TracingBuilderTool;
    dirty: boolean;
    syncDraft: (draft: TracingBuilderDraft) => void;
    setTool: (tool: TracingBuilderTool) => void;
    setActiveRound: (roundId: string | null) => void;
    setActiveStroke: (strokeId: string | null) => void;
    setSelectedWaypoint: (index: number | null) => void;
    addRound: () => string;
    updateRoundLabel: (roundId: string, label: string) => void;
    removeRound: (roundId: string) => void;
    moveRound: (roundId: string, direction: -1 | 1) => void;
    addStroke: (roundId: string) => string;
    removeStroke: (roundId: string, strokeId: string) => void;
    moveStroke: (roundId: string, strokeId: string, direction: -1 | 1) => void;
    setStrokeWidth: (roundId: string, strokeId: string, width: number) => void;
    addWaypoint: (roundId: string, strokeId: string, point: Point) => void;
    updateWaypoint: (
        roundId: string,
        strokeId: string,
        index: number,
        point: Point,
    ) => void;
    removeWaypoint: (roundId: string, strokeId: string, index: number) => void;
    setHitRadius: (hitRadius: number) => void;
};

function sortRounds(rounds: TracingBuilderRound[]): TracingBuilderRound[] {
    return [...rounds]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((round, index) => ({ ...round, sortOrder: index }));
}

function updateRound(
    rounds: TracingBuilderRound[],
    roundId: string,
    updater: (round: TracingBuilderRound) => TracingBuilderRound,
): TracingBuilderRound[] {
    return rounds.map((round) =>
        round.id === roundId ? updater(round) : round,
    );
}

export function createTracingBuilderStore(initialDraft: TracingBuilderDraft) {
    const firstRound = sortRounds(initialDraft.rounds)[0] ?? null;

    return createStore<TracingBuilderState>()((set, get) => ({
        draft: {
            ...initialDraft,
            rounds: sortRounds(initialDraft.rounds),
            settings: {
                hitRadius: initialDraft.settings?.hitRadius ?? 12,
            },
        },
        activeRoundId: firstRound?.id ?? null,
        activeStrokeId: firstRound?.strokes[0]?.id ?? null,
        selectedWaypointIndex: null,
        tool: 'place',
        dirty: false,
        syncDraft: (draft) => {
            const rounds = sortRounds(draft.rounds);
            const activeRoundId = get().activeRoundId;
            const stillExists = rounds.some(
                (round) => round.id === activeRoundId,
            );
            const nextActive = stillExists
                ? activeRoundId
                : (rounds[0]?.id ?? null);
            const activeRound = rounds.find((round) => round.id === nextActive);
            const activeStrokeId = get().activeStrokeId;
            const strokeExists = activeRound?.strokes.some(
                (stroke) => stroke.id === activeStrokeId,
            );

            set({
                draft: {
                    ...draft,
                    rounds,
                    settings: {
                        hitRadius: draft.settings?.hitRadius ?? 12,
                    },
                },
                activeRoundId: nextActive,
                activeStrokeId: strokeExists
                    ? activeStrokeId
                    : (activeRound?.strokes[0]?.id ?? null),
                selectedWaypointIndex: null,
                dirty: false,
            });
        },
        setTool: (tool) => set({ tool }),
        setActiveRound: (roundId) => {
            const round = get().draft.rounds.find(
                (item) => item.id === roundId,
            );
            set({
                activeRoundId: roundId,
                activeStrokeId: round?.strokes[0]?.id ?? null,
                selectedWaypointIndex: null,
            });
        },
        setActiveStroke: (strokeId) =>
            set({ activeStrokeId: strokeId, selectedWaypointIndex: null }),
        setSelectedWaypoint: (index) => set({ selectedWaypointIndex: index }),
        addRound: () => {
            const id = createRoundId();
            set((state) => {
                const rounds = sortRounds([
                    ...state.draft.rounds,
                    {
                        id,
                        label: `Round ${state.draft.rounds.length + 1}`,
                        sortOrder: state.draft.rounds.length,
                        voice: null,
                        width: null,
                        height: null,
                        originalArtworkUrl: null,
                        previewArtworkUrl: null,
                        thumbnailUrl: null,
                        originalArtworkPath: null,
                        previewArtworkPath: null,
                        thumbnailPath: null,
                        strokes: [],
                    },
                ]);

                return {
                    draft: { ...state.draft, rounds },
                    activeRoundId: id,
                    activeStrokeId: null,
                    selectedWaypointIndex: null,
                    dirty: true,
                };
            });

            return id;
        },
        updateRoundLabel: (roundId, label) =>
            set((state) => ({
                draft: {
                    ...state.draft,
                    rounds: updateRound(state.draft.rounds, roundId, (round) => ({
                        ...round,
                        label,
                    })),
                },
                dirty: true,
            })),
        removeRound: (roundId) =>
            set((state) => {
                const rounds = sortRounds(
                    state.draft.rounds.filter((round) => round.id !== roundId),
                );
                const nextActive =
                    state.activeRoundId === roundId
                        ? (rounds[0]?.id ?? null)
                        : state.activeRoundId;
                const activeRound = rounds.find(
                    (round) => round.id === nextActive,
                );

                return {
                    draft: { ...state.draft, rounds },
                    activeRoundId: nextActive,
                    activeStrokeId: activeRound?.strokes[0]?.id ?? null,
                    selectedWaypointIndex: null,
                    dirty: true,
                };
            }),
        moveRound: (roundId, direction) =>
            set((state) => {
                const rounds = sortRounds(state.draft.rounds);
                const index = rounds.findIndex((round) => round.id === roundId);
                const target = index + direction;

                if (index < 0 || target < 0 || target >= rounds.length) {
                    return state;
                }

                const swapped = [...rounds];
                [swapped[index], swapped[target]] = [
                    swapped[target],
                    swapped[index],
                ];

                return {
                    draft: {
                        ...state.draft,
                        rounds: sortRounds(swapped),
                    },
                    dirty: true,
                };
            }),
        addStroke: (roundId) => {
            const id = createStrokeId();
            set((state) => ({
                draft: {
                    ...state.draft,
                    rounds: updateRound(state.draft.rounds, roundId, (round) => ({
                        ...round,
                        strokes: [
                            ...round.strokes,
                            { id, width: 14, waypoints: [] },
                        ],
                    })),
                },
                activeStrokeId: id,
                selectedWaypointIndex: null,
                dirty: true,
            }));

            return id;
        },
        removeStroke: (roundId, strokeId) =>
            set((state) => {
                const rounds = updateRound(
                    state.draft.rounds,
                    roundId,
                    (round) => ({
                        ...round,
                        strokes: round.strokes.filter(
                            (stroke) => stroke.id !== strokeId,
                        ),
                    }),
                );
                const activeRound = rounds.find((round) => round.id === roundId);

                return {
                    draft: { ...state.draft, rounds },
                    activeStrokeId:
                        state.activeStrokeId === strokeId
                            ? (activeRound?.strokes[0]?.id ?? null)
                            : state.activeStrokeId,
                    selectedWaypointIndex: null,
                    dirty: true,
                };
            }),
        moveStroke: (roundId, strokeId, direction) =>
            set((state) => ({
                draft: {
                    ...state.draft,
                    rounds: updateRound(state.draft.rounds, roundId, (round) => {
                        const strokes = [...round.strokes];
                        const index = strokes.findIndex(
                            (stroke) => stroke.id === strokeId,
                        );
                        const target = index + direction;

                        if (
                            index < 0 ||
                            target < 0 ||
                            target >= strokes.length
                        ) {
                            return round;
                        }

                        [strokes[index], strokes[target]] = [
                            strokes[target],
                            strokes[index],
                        ];

                        return { ...round, strokes };
                    }),
                },
                dirty: true,
            })),
        setStrokeWidth: (roundId, strokeId, width) =>
            set((state) => ({
                draft: {
                    ...state.draft,
                    rounds: updateRound(state.draft.rounds, roundId, (round) => ({
                        ...round,
                        strokes: round.strokes.map((stroke) =>
                            stroke.id === strokeId
                                ? { ...stroke, width }
                                : stroke,
                        ),
                    })),
                },
                dirty: true,
            })),
        addWaypoint: (roundId, strokeId, point) =>
            set((state) => ({
                draft: {
                    ...state.draft,
                    rounds: updateRound(state.draft.rounds, roundId, (round) => ({
                        ...round,
                        strokes: round.strokes.map((stroke) =>
                            stroke.id === strokeId
                                ? {
                                      ...stroke,
                                      waypoints: [...stroke.waypoints, point],
                                  }
                                : stroke,
                        ),
                    })),
                },
                dirty: true,
            })),
        updateWaypoint: (roundId, strokeId, index, point) =>
            set((state) => ({
                draft: {
                    ...state.draft,
                    rounds: updateRound(state.draft.rounds, roundId, (round) => ({
                        ...round,
                        strokes: round.strokes.map((stroke) => {
                            if (stroke.id !== strokeId) {
                                return stroke;
                            }

                            const waypoints = [...stroke.waypoints];
                            waypoints[index] = point;

                            return { ...stroke, waypoints };
                        }),
                    })),
                },
                dirty: true,
            })),
        removeWaypoint: (roundId, strokeId, index) =>
            set((state) => ({
                draft: {
                    ...state.draft,
                    rounds: updateRound(state.draft.rounds, roundId, (round) => ({
                        ...round,
                        strokes: round.strokes.map((stroke) => {
                            if (stroke.id !== strokeId) {
                                return stroke;
                            }

                            return {
                                ...stroke,
                                waypoints: stroke.waypoints.filter(
                                    (_, waypointIndex) =>
                                        waypointIndex !== index,
                                ),
                            };
                        }),
                    })),
                },
                selectedWaypointIndex: null,
                dirty: true,
            })),
        setHitRadius: (hitRadius) =>
            set((state) => ({
                draft: {
                    ...state.draft,
                    settings: { ...state.draft.settings, hitRadius },
                },
                dirty: true,
            })),
    }));
}

export type TracingBuilderStore = ReturnType<typeof createTracingBuilderStore>;

export function getActiveRound(
    draft: TracingBuilderDraft,
    activeRoundId: string | null,
): TracingBuilderRound | null {
    return draft.rounds.find((round) => round.id === activeRoundId) ?? null;
}

export function getActiveStroke(
    round: TracingBuilderRound | null,
    activeStrokeId: string | null,
): TracingStroke | null {
    return round?.strokes.find((stroke) => stroke.id === activeStrokeId) ?? null;
}
