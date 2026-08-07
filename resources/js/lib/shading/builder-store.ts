import { createStore, type StoreApi } from 'zustand/vanilla';
import { allocateMaskColors } from '@/lib/shading/colors';
import {
    clampPlayerPalette,
    defaultShadingRewards,
    defaultShadingSettings,
} from '@/lib/shading/scoring';
import type {
    BuilderMode,
    BuilderTool,
    EditorRegion,
    Point,
    RegionCommand,
    ShadingRewards,
    ShadingSettings,
} from '@/types/shading';

export type BuilderOverlap = {
    regionA: string;
    regionB: string;
    pixelCount: number;
};

type BuilderSnapshot = {
    regions: EditorRegion[];
    settings: ShadingSettings;
    rewards: ShadingRewards;
};

export type ShadingBuilderState = BuilderSnapshot & {
    mode: BuilderMode;
    tool: BuilderTool;
    selectedRegionKey: string | null;
    revision: number;
    dirty: boolean;
    overlaps: BuilderOverlap[];
    history: BuilderSnapshot[];
    future: BuilderSnapshot[];
    setMode: (mode: BuilderMode) => void;
    setTool: (tool: BuilderTool) => void;
    selectRegion: (key: string | null) => void;
    addRegion: () => void;
    updateRegion: (
        key: string,
        patch: Partial<Omit<EditorRegion, 'key'>>,
    ) => void;
    removeRegion: (key: string) => void;
    moveRegion: (key: string, direction: -1 | 1) => void;
    addCommand: (key: string, command: RegionCommand) => void;
    updatePolygonPoint: (
        key: string,
        commandIndex: number,
        pointIndex: number,
        point: Point,
    ) => void;
    updateSettings: (patch: Partial<ShadingSettings>) => void;
    updateRewards: (patch: Partial<ShadingRewards>) => void;
    setOverlaps: (overlaps: BuilderOverlap[]) => void;
    markSaved: (revision: number) => void;
    undo: () => void;
    redo: () => void;
    reset: (snapshot: BuilderSnapshot, revision: number) => void;
};

type InitialBuilderState = {
    regions?: EditorRegion[];
    settings?: ShadingSettings;
    rewards?: ShadingRewards;
    revision: number;
};

const HISTORY_LIMIT = 50;

function cloneSnapshot(snapshot: BuilderSnapshot): BuilderSnapshot {
    return structuredClone(snapshot);
}

function currentSnapshot(state: ShadingBuilderState): BuilderSnapshot {
    return cloneSnapshot({
        regions: state.regions,
        settings: state.settings,
        rewards: state.rewards,
    });
}

function pushHistory(
    state: ShadingBuilderState,
): Pick<ShadingBuilderState, 'history' | 'future' | 'dirty'> {
    return {
        history: [...state.history, currentSnapshot(state)].slice(
            -HISTORY_LIMIT,
        ),
        future: [],
        dirty: true,
    };
}

function createRegion(existingCount: number): EditorRegion {
    const [maskColor] = allocateMaskColors(existingCount + 1).slice(-1);

    return {
        key: `region_${crypto.randomUUID().replaceAll('-', '').slice(0, 12)}`,
        name: `Region ${existingCount + 1}`,
        maskColor,
        targetColor: '#ef4444',
        required: true,
        requiredCoverage: 0.8,
        colorTolerance: 40,
        hint: null,
        points: 10,
        sortOrder: existingCount,
        commands: [],
    };
}

function normalizeSettings(settings: ShadingSettings): ShadingSettings {
    return {
        ...settings,
        palette: clampPlayerPalette(settings.palette),
    };
}

export function createShadingBuilderStore(
    initial: InitialBuilderState,
): StoreApi<ShadingBuilderState> {
    const initialSnapshot: BuilderSnapshot = {
        regions: structuredClone(initial.regions ?? []),
        settings: normalizeSettings(
            structuredClone(initial.settings ?? defaultShadingSettings()),
        ),
        rewards: structuredClone(initial.rewards ?? defaultShadingRewards()),
    };

    return createStore<ShadingBuilderState>((set) => ({
        ...initialSnapshot,
        mode: 'artwork',
        tool: 'select',
        selectedRegionKey: initialSnapshot.regions[0]?.key ?? null,
        revision: initial.revision,
        dirty: false,
        overlaps: [],
        history: [],
        future: [],
        setMode: (mode) => set({ mode }),
        setTool: (tool) => set({ tool }),
        selectRegion: (selectedRegionKey) => set({ selectedRegionKey }),
        addRegion: () =>
            set((state) => {
                const region = createRegion(state.regions.length);

                return {
                    ...pushHistory(state),
                    regions: [...state.regions, region],
                    selectedRegionKey: region.key,
                    mode: 'regions',
                    tool: 'polygon',
                };
            }),
        updateRegion: (key, patch) =>
            set((state) => ({
                ...pushHistory(state),
                regions: state.regions.map((region) =>
                    region.key === key ? { ...region, ...patch } : region,
                ),
            })),
        removeRegion: (key) =>
            set((state) => {
                const regions = state.regions
                    .filter((region) => region.key !== key)
                    .map((region, index) => ({
                        ...region,
                        sortOrder: index,
                    }));

                return {
                    ...pushHistory(state),
                    regions,
                    selectedRegionKey:
                        state.selectedRegionKey === key
                            ? (regions[0]?.key ?? null)
                            : state.selectedRegionKey,
                };
            }),
        moveRegion: (key, direction) =>
            set((state) => {
                const currentIndex = state.regions.findIndex(
                    (region) => region.key === key,
                );
                const nextIndex = currentIndex + direction;

                if (
                    currentIndex < 0 ||
                    nextIndex < 0 ||
                    nextIndex >= state.regions.length
                ) {
                    return state;
                }

                const regions = [...state.regions];
                [regions[currentIndex], regions[nextIndex]] = [
                    regions[nextIndex],
                    regions[currentIndex],
                ];

                return {
                    ...pushHistory(state),
                    regions: regions.map((region, index) => ({
                        ...region,
                        sortOrder: index,
                    })),
                };
            }),
        addCommand: (key, command) =>
            set((state) => ({
                ...pushHistory(state),
                regions: state.regions.map((region) =>
                    region.key === key
                        ? {
                              ...region,
                              commands: [...region.commands, command],
                          }
                        : region,
                ),
            })),
        updatePolygonPoint: (key, commandIndex, pointIndex, point) =>
            set((state) => ({
                ...pushHistory(state),
                regions: state.regions.map((region) => {
                    if (region.key !== key) {
                        return region;
                    }

                    const commands = region.commands.map(
                        (command, currentCommandIndex) => {
                            if (
                                currentCommandIndex !== commandIndex ||
                                command.type !== 'polygon'
                            ) {
                                return command;
                            }

                            return {
                                ...command,
                                points: command.points.map(
                                    (currentPoint, currentPointIndex) =>
                                        currentPointIndex === pointIndex
                                            ? point
                                            : currentPoint,
                                ),
                            };
                        },
                    );

                    return { ...region, commands };
                }),
            })),
        updateSettings: (patch) =>
            set((state) => ({
                ...pushHistory(state),
                settings: normalizeSettings({ ...state.settings, ...patch }),
            })),
        updateRewards: (patch) =>
            set((state) => ({
                ...pushHistory(state),
                rewards: { ...state.rewards, ...patch },
            })),
        setOverlaps: (overlaps) => set({ overlaps }),
        markSaved: (revision) =>
            set({
                revision,
                dirty: false,
                history: [],
                future: [],
            }),
        undo: () =>
            set((state) => {
                const previous = state.history.at(-1);

                if (!previous) {
                    return state;
                }

                return {
                    ...cloneSnapshot(previous),
                    history: state.history.slice(0, -1),
                    future: [currentSnapshot(state), ...state.future].slice(
                        0,
                        HISTORY_LIMIT,
                    ),
                    dirty: true,
                };
            }),
        redo: () =>
            set((state) => {
                const next = state.future[0];

                if (!next) {
                    return state;
                }

                return {
                    ...cloneSnapshot(next),
                    history: [...state.history, currentSnapshot(state)].slice(
                        -HISTORY_LIMIT,
                    ),
                    future: state.future.slice(1),
                    dirty: true,
                };
            }),
        reset: (snapshot, revision) =>
            set({
                ...cloneSnapshot({
                    ...snapshot,
                    settings: normalizeSettings(snapshot.settings),
                }),
                revision,
                dirty: false,
                overlaps: [],
                history: [],
                future: [],
                selectedRegionKey: snapshot.regions[0]?.key ?? null,
            }),
    }));
}
