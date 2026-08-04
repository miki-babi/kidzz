import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import {
    loadImageData,
    pointInRegion,
    rasterizeStrokesToImageData,
    regionKeyAtPoint,
    resolveHintRegionKey,
    sampleRegionDemoPoints,
    toBoundedShadingSummary,
} from '@/components/game/shading/drawing-layer';
import type {
    ShadingDrawingTool,
    ShadingStroke,
} from '@/components/game/shading/drawing-layer';
import { simplifyPolyline } from '@/lib/shading/coords';
import { createHintDemoController } from '@/lib/hint-demo';
import {
    clearShadingStrokes,
    loadShadingStrokes,
    saveShadingStrokes,
    shadingStrokeAutosaveKey,
} from '@/lib/shading/stroke-autosave';
import { validateDrawingWithFallback } from '@/lib/shading/workers';
import type {
    Point,
    ShadingDefinition,
    ShadingGameResultSummary,
    ValidationResult,
} from '@/types/shading';

const MAX_UNDO_STEPS = 50;
export const PLAYER_BRUSH_SIZE = 28;

export type DrawingState = {
    strokes: ShadingStroke[];
    activeStroke: ShadingStroke | null;
    redoStack: ShadingStroke[];
    undoableCount: number;
};

type DrawingAction =
    | { type: 'start'; stroke: ShadingStroke }
    | { type: 'append'; point: Point }
    | { type: 'finish'; stroke: ShadingStroke | null }
    | { type: 'cancel' }
    | { type: 'undo' }
    | { type: 'redo' }
    | { type: 'reset' }
    | { type: 'hydrate'; strokes: ShadingStroke[] }
    | { type: 'removeIds'; ids: string[] };

export function drawingReducer(
    state: DrawingState,
    action: DrawingAction,
): DrawingState {
    switch (action.type) {
        case 'start': {
            const pending = state.activeStroke;

            if (!pending || pending.points.length === 0) {
                return { ...state, activeStroke: action.stroke };
            }

            return {
                strokes: [...state.strokes, pending],
                activeStroke: action.stroke,
                redoStack: [],
                undoableCount: Math.min(
                    MAX_UNDO_STEPS,
                    state.undoableCount + 1,
                ),
            };
        }
        case 'append':
            if (!state.activeStroke) {
                return state;
            }

            return {
                ...state,
                activeStroke: {
                    ...state.activeStroke,
                    points: [...state.activeStroke.points, action.point],
                },
            };
        case 'finish':
            if (!action.stroke) {
                return { ...state, activeStroke: null };
            }

            return {
                strokes: [...state.strokes, action.stroke],
                activeStroke: null,
                redoStack: [],
                undoableCount: Math.min(
                    MAX_UNDO_STEPS,
                    state.undoableCount + 1,
                ),
            };
        case 'cancel':
            return { ...state, activeStroke: null };
        case 'undo': {
            if (state.undoableCount === 0 || state.strokes.length === 0) {
                return state;
            }

            const removed = state.strokes[state.strokes.length - 1];

            return {
                strokes: state.strokes.slice(0, -1),
                activeStroke: null,
                redoStack: [...state.redoStack, removed],
                undoableCount: state.undoableCount - 1,
            };
        }
        case 'redo': {
            const restored = state.redoStack[state.redoStack.length - 1];

            if (!restored) {
                return state;
            }

            return {
                strokes: [...state.strokes, restored],
                activeStroke: null,
                redoStack: state.redoStack.slice(0, -1),
                undoableCount: Math.min(
                    MAX_UNDO_STEPS,
                    state.undoableCount + 1,
                ),
            };
        }
        case 'reset':
            return {
                strokes: [],
                activeStroke: null,
                redoStack: [],
                undoableCount: 0,
            };
        case 'hydrate':
            return {
                strokes: action.strokes,
                activeStroke: null,
                redoStack: [],
                undoableCount: Math.min(MAX_UNDO_STEPS, action.strokes.length),
            };
        case 'removeIds': {
            const ids = new Set(action.ids);
            const strokes = state.strokes.filter(
                (stroke) => !ids.has(stroke.id),
            );
            const activeStroke =
                state.activeStroke && ids.has(state.activeStroke.id)
                    ? null
                    : state.activeStroke;

            return {
                strokes,
                activeStroke,
                redoStack: state.redoStack.filter(
                    (stroke) => !ids.has(stroke.id),
                ),
                undoableCount: Math.min(state.undoableCount, strokes.length),
            };
        }
    }
}

function commitStrokePoints(stroke: ShadingStroke): ShadingStroke {
    const points =
        stroke.points.length > 2
            ? simplifyPolyline(stroke.points, 0.65)
            : stroke.points;

    return { ...stroke, points };
}

function createStrokeId(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
        return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export type ShadingCompletion = {
    score: number;
    summary: ShadingGameResultSummary;
    hintCount: number;
    retryCount: number;
};

export type ShadingCheckEvent = {
    result: ValidationResult;
    summary: ShadingGameResultSummary;
    hintCount: number;
    retryCount: number;
    undoCount: number;
    redoCount: number;
    checkSequence: number;
};

type UseShadingRuntimeOptions = {
    definition: ShadingDefinition;
    gameRoutePath?: string;
    enableStrokeAutosave?: boolean;
    onCheck?: (event: ShadingCheckEvent) => Promise<void> | void;
    onComplete?: (completion: ShadingCompletion) => void;
};

export function useShadingRuntime({
    definition,
    gameRoutePath,
    enableStrokeAutosave = false,
    onCheck,
    onComplete,
}: UseShadingRuntimeOptions) {
    const initialColor =
        definition.settings.palette[0] ??
        definition.regions[0]?.targetColor ??
        '#3b82f6';
    const [drawing, dispatch] = useReducer(drawingReducer, {
        strokes: [],
        activeStroke: null,
        redoStack: [],
        undoableCount: 0,
    });
    const [tool, setToolState] = useState<ShadingDrawingTool>('none');
    const [selectedRegionKey, setSelectedRegionKey] = useState<string | null>(
        null,
    );
    const [selectedColor, setSelectedColor] = useState(initialColor);
    const brushSize = PLAYER_BRUSH_SIZE;
    const [validationResult, setValidationResult] =
        useState<ValidationResult | null>(null);
    const [checking, setChecking] = useState(false);
    const [maskLoading, setMaskLoading] = useState(true);
    const [maskImageData, setMaskImageData] = useState<ImageData | null>(null);
    const [runtimeError, setRuntimeError] = useState<string | null>(null);
    const [hintRegionKey, setHintRegionKey] = useState<string | null>(null);
    const [hintCount, setHintCount] = useState(0);
    const [demoPlaying, setDemoPlaying] = useState(false);
    const [retryCount, setRetryCount] = useState(0);
    const [undoCount, setUndoCount] = useState(0);
    const [redoCount, setRedoCount] = useState(0);
    const [checkSequence, setCheckSequence] = useState(0);
    const maskDataRef = useRef<ImageData | null>(null);
    const maskPromiseRef = useRef<Promise<ImageData> | null>(null);
    const activeStrokeRef = useRef<ShadingStroke | null>(null);
    const completionNotifiedRef = useRef(false);
    const demoPlayingRef = useRef(false);
    const demoControllerRef = useRef(createHintDemoController());
    const onCheckRef = useRef(onCheck);
    const onCompleteRef = useRef(onComplete);
    const autosaveKey =
        enableStrokeAutosave && gameRoutePath
            ? shadingStrokeAutosaveKey(
                  gameRoutePath,
                  definition.gameVersionId,
              )
            : null;
    const [autosaveHydrated, setAutosaveHydrated] = useState(false);

    useEffect(() => {
        onCheckRef.current = onCheck;
    }, [onCheck]);

    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    useEffect(() => {
        const controller = demoControllerRef.current;

        return () => {
            controller.cancelAll();
            demoPlayingRef.current = false;
        };
    }, []);

    useEffect(() => {
        if (!autosaveKey) {
            setAutosaveHydrated(true);

            return;
        }

        setAutosaveHydrated(false);

        const restored = loadShadingStrokes(
            autosaveKey,
            definition.gameVersionId,
        );

        if (restored.length > 0) {
            dispatch({ type: 'hydrate', strokes: restored });
        }

        setAutosaveHydrated(true);
    }, [autosaveKey, definition.gameVersionId]);

    useEffect(() => {
        if (
            !autosaveKey ||
            !autosaveHydrated ||
            drawing.activeStroke ||
            validationResult?.completed
        ) {
            return;
        }

        saveShadingStrokes(
            autosaveKey,
            drawing.strokes,
            definition.gameVersionId,
        );
    }, [
        autosaveHydrated,
        autosaveKey,
        definition.gameVersionId,
        drawing.activeStroke,
        drawing.strokes,
        validationResult?.completed,
    ]);

    const ensureMaskData = useCallback(async (): Promise<ImageData> => {
        if (maskDataRef.current) {
            return maskDataRef.current;
        }

        if (!maskPromiseRef.current) {
            maskPromiseRef.current = loadImageData(
                definition.maskUrl,
                definition.width,
                definition.height,
            );
        }

        const imageData = await maskPromiseRef.current;
        maskDataRef.current = imageData;

        return imageData;
    }, [definition.height, definition.maskUrl, definition.width]);

    useEffect(() => {
        let active = true;
        maskDataRef.current = null;
        maskPromiseRef.current = null;
        completionNotifiedRef.current = false;

        void ensureMaskData()
            .then((imageData) => {
                if (active) {
                    setMaskImageData(imageData);
                }
            })
            .catch((error: unknown) => {
                if (active) {
                    setMaskImageData(null);
                    setRuntimeError(
                        error instanceof Error
                            ? error.message
                            : 'Unable to load the shading mask.',
                    );
                }
            })
            .finally(() => {
                if (active) {
                    setMaskLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [ensureMaskData]);

    const selectRegion = useCallback((regionKey: string): void => {
        setSelectedRegionKey(regionKey);
        setToolState('brush');
        setHintRegionKey((current) => (current === regionKey ? current : null));
    }, []);

    const hitTestRegion = useCallback(
        (point: Point): string | null => {
            const mask = maskDataRef.current;

            if (!mask) {
                return null;
            }

            return regionKeyAtPoint(mask, definition.regions, point);
        },
        [definition.regions],
    );

    const beginStroke = useCallback(
        (point: Point, regionKeyOverride?: string): void => {
            if (checking || validationResult?.completed) {
                return;
            }

            const regionKey = regionKeyOverride ?? selectedRegionKey;

            if (!regionKey) {
                return;
            }

            // Selecting a region (or clicking with the brush off) always
            // resumes painting, so start the stroke with the brush.
            const strokeTool =
                tool === 'none' || regionKey !== selectedRegionKey
                    ? 'brush'
                    : tool;
            const mask = maskDataRef.current;

            if (
                !mask ||
                !pointInRegion(mask, definition.regions, regionKey, point)
            ) {
                return;
            }

            const pending = activeStrokeRef.current;

            if (pending && pending.points.length > 0) {
                dispatch({
                    type: 'finish',
                    stroke: commitStrokePoints(pending),
                });
            }

            const stroke: ShadingStroke = {
                id: createStrokeId(),
                tool: strokeTool,
                color: selectedColor,
                brushSize,
                points: [point],
                regionKey,
            };
            activeStrokeRef.current = stroke;
            dispatch({ type: 'start', stroke });
        },
        [
            brushSize,
            checking,
            definition.regions,
            selectedColor,
            selectedRegionKey,
            tool,
            validationResult?.completed,
        ],
    );

    const appendStrokePoint = useCallback(
        (point: Point): void => {
            const activeStroke = activeStrokeRef.current;

            if (!activeStroke) {
                return;
            }

            const mask = maskDataRef.current;

            if (
                !mask ||
                !pointInRegion(
                    mask,
                    definition.regions,
                    activeStroke.regionKey,
                    point,
                )
            ) {
                return;
            }

            const previous =
                activeStroke.points[activeStroke.points.length - 1];

            if (
                previous &&
                Math.hypot(point.x - previous.x, point.y - previous.y) < 0.25
            ) {
                return;
            }

            activeStrokeRef.current = {
                ...activeStroke,
                points: [...activeStroke.points, point],
            };
            dispatch({ type: 'append', point });
        },
        [definition.regions],
    );

    const finishStroke = useCallback((): void => {
        const activeStroke = activeStrokeRef.current;
        activeStrokeRef.current = null;

        if (!activeStroke) {
            dispatch({ type: 'finish', stroke: null });

            return;
        }

        dispatch({
            type: 'finish',
            stroke: commitStrokePoints(activeStroke),
        });
    }, []);

    const cancelStroke = useCallback((): void => {
        activeStrokeRef.current = null;
        dispatch({ type: 'cancel' });
    }, []);

    const setTool = useCallback(
        (nextTool: ShadingDrawingTool): void => {
            if (nextTool === 'eraser' && !definition.settings.allowEraser) {
                return;
            }

            setToolState(nextTool);
        },
        [definition.settings.allowEraser],
    );

    const toggleTool = useCallback(
        (nextTool: Exclude<ShadingDrawingTool, 'none'>): void => {
            if (nextTool === 'eraser' && !definition.settings.allowEraser) {
                return;
            }

            setToolState((current) =>
                current === nextTool ? 'none' : nextTool,
            );
        },
        [definition.settings.allowEraser],
    );

    const undo = useCallback((): void => {
        if (!definition.settings.allowUndo || drawing.undoableCount === 0) {
            return;
        }

        dispatch({ type: 'undo' });
        setUndoCount((count) => count + 1);
    }, [definition.settings.allowUndo, drawing.undoableCount]);

    const redo = useCallback((): void => {
        if (!definition.settings.allowUndo || drawing.redoStack.length === 0) {
            return;
        }

        dispatch({ type: 'redo' });
        setRedoCount((count) => count + 1);
    }, [definition.settings.allowUndo, drawing.redoStack.length]);

    const reset = useCallback((): void => {
        activeStrokeRef.current = null;
        dispatch({ type: 'reset' });
        setValidationResult(null);
        setHintRegionKey(null);
        setRuntimeError(null);
        setToolState('none');

        if (autosaveKey) {
            clearShadingStrokes(autosaveKey);
        }
    }, [autosaveKey]);

    const showHint = useCallback((): void => {
        if (!definition.settings.allowHints || demoPlayingRef.current) {
            return;
        }

        const regionKey = resolveHintRegionKey(
            definition.regions,
            validationResult?.regions,
        );

        if (!regionKey) {
            return;
        }

        const region = definition.regions.find(
            (entry) => entry.key === regionKey,
        );

        if (!region) {
            return;
        }

        demoPlayingRef.current = true;
        setDemoPlaying(true);
        setHintRegionKey(regionKey);
        setSelectedRegionKey(regionKey);
        setToolState('brush');
        setHintCount((count) => count + 1);

        const controller = demoControllerRef.current;
        controller.cancelAll();

        void (async () => {
            try {
                const mask = await ensureMaskData();

                if (!demoPlayingRef.current) {
                    return;
                }

                const points = sampleRegionDemoPoints(
                    mask,
                    definition.regions,
                    region,
                );

                if (points.length < 2) {
                    await controller.wait(900).finished;

                    if (!demoPlayingRef.current) {
                        return;
                    }

                    setHintRegionKey(null);
                    demoPlayingRef.current = false;
                    setDemoPlaying(false);

                    return;
                }

                const strokeId = createStrokeId();
                const stroke: ShadingStroke = {
                    id: strokeId,
                    tool: 'brush',
                    color: region.targetColor,
                    brushSize: PLAYER_BRUSH_SIZE,
                    points: [points[0]],
                    regionKey,
                };
                activeStrokeRef.current = stroke;
                dispatch({ type: 'start', stroke });

                const move = controller.tween({
                    durationMs: Math.min(1600, 400 + points.length * 40),
                    onUpdate: (progress) => {
                        if (!demoPlayingRef.current) {
                            return;
                        }

                        const index = Math.max(
                            1,
                            Math.ceil(progress * points.length) - 1,
                        );
                        const point = points[index];

                        if (!point || !activeStrokeRef.current) {
                            return;
                        }

                        const previous =
                            activeStrokeRef.current.points[
                                activeStrokeRef.current.points.length - 1
                            ];

                        if (
                            previous &&
                            previous.x === point.x &&
                            previous.y === point.y
                        ) {
                            return;
                        }

                        activeStrokeRef.current = {
                            ...activeStrokeRef.current,
                            points: [...activeStrokeRef.current.points, point],
                        };
                        dispatch({ type: 'append', point });
                    },
                });
                await move.finished;

                if (!demoPlayingRef.current) {
                    return;
                }

                const finished = activeStrokeRef.current;
                activeStrokeRef.current = null;

                if (finished && finished.points.length > 0) {
                    dispatch({
                        type: 'finish',
                        stroke: commitStrokePoints(finished),
                    });
                } else {
                    dispatch({ type: 'finish', stroke: null });
                }

                await controller.wait(500).finished;

                if (!demoPlayingRef.current) {
                    return;
                }

                dispatch({ type: 'removeIds', ids: [strokeId] });
                setHintRegionKey(null);
                demoPlayingRef.current = false;
                setDemoPlaying(false);
            } catch {
                activeStrokeRef.current = null;
                dispatch({ type: 'cancel' });
                setHintRegionKey(null);
                demoPlayingRef.current = false;
                setDemoPlaying(false);
            }
        })();
    }, [
        definition.regions,
        definition.settings.allowHints,
        ensureMaskData,
        validationResult?.regions,
    ]);

    const dismissHint = useCallback((): void => {
        demoControllerRef.current.cancelAll();
        demoPlayingRef.current = false;
        setDemoPlaying(false);
        setHintRegionKey(null);
    }, []);

    const check = useCallback(async (): Promise<ValidationResult | null> => {
        if (checking || drawing.strokes.length === 0) {
            return null;
        }

        setChecking(true);
        setRuntimeError(null);

        try {
            const mask = await ensureMaskData();
            const drawingData = rasterizeStrokesToImageData(
                definition.width,
                definition.height,
                drawing.strokes,
                {
                    mask,
                    regions: definition.regions,
                },
            );
            const result = await validateDrawingWithFallback({
                width: definition.width,
                height: definition.height,
                maskRgba: mask.data,
                drawingRgba: drawingData.data,
                regions: definition.regions,
                rewards: definition.rewards,
            });
            const nextCheckSequence = checkSequence + 1;
            const nextRetryCount = result.completed
                ? retryCount
                : retryCount + 1;
            const summary = toBoundedShadingSummary(
                result,
                definition.regions.map((region) => region.key),
            );
            const checkEvent: ShadingCheckEvent = {
                result,
                summary,
                hintCount,
                retryCount: nextRetryCount,
                undoCount,
                redoCount,
                checkSequence: nextCheckSequence,
            };

            if (!result.completed) {
                setCheckSequence(nextCheckSequence);
                setValidationResult(result);
                setRetryCount(nextRetryCount);

                try {
                    await onCheckRef.current?.(checkEvent);
                } catch (error) {
                    setRuntimeError(
                        error instanceof Error
                            ? error.message
                            : 'The check worked, but progress could not be saved.',
                    );
                }

                return result;
            }

            await onCheckRef.current?.(checkEvent);
            setCheckSequence(nextCheckSequence);
            setValidationResult(result);

            if (!completionNotifiedRef.current) {
                completionNotifiedRef.current = true;

                if (autosaveKey) {
                    clearShadingStrokes(autosaveKey);
                }

                onCompleteRef.current?.({
                    score: Math.min(100, Math.max(0, Math.round(result.score))),
                    summary,
                    hintCount,
                    retryCount,
                });
            }

            return result;
        } catch (error) {
            setRuntimeError(
                error instanceof Error
                    ? error.message
                    : 'Unable to check this drawing.',
            );

            return null;
        } finally {
            setChecking(false);
        }
    }, [
        autosaveKey,
        checkSequence,
        checking,
        definition.height,
        definition.regions,
        definition.rewards,
        definition.width,
        drawing.strokes,
        ensureMaskData,
        hintCount,
        redoCount,
        retryCount,
        undoCount,
    ]);

    return {
        strokes: drawing.strokes,
        activeStroke: drawing.activeStroke,
        tool,
        selectedRegionKey,
        selectedColor,
        brushSize,
        validationResult,
        checking,
        maskLoading,
        maskImageData,
        runtimeError,
        hintRegionKey,
        hintCount,
        demoPlaying,
        retryCount,
        undoCount,
        redoCount,
        checkSequence,
        canUndo: definition.settings.allowUndo && drawing.undoableCount > 0,
        canRedo: definition.settings.allowUndo && drawing.redoStack.length > 0,
        canCheck:
            drawing.strokes.length > 0 &&
            !checking &&
            !maskLoading &&
            !validationResult?.completed,
        beginStroke,
        appendStrokePoint,
        finishStroke,
        cancelStroke,
        selectRegion,
        hitTestRegion,
        setTool,
        toggleTool,
        setSelectedColor,
        undo,
        redo,
        reset,
        showHint,
        dismissHint,
        check,
    };
}
