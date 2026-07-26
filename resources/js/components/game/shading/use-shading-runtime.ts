import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import {
    loadImageData,
    rasterizeStrokesToImageData,
    toBoundedShadingSummary,
} from '@/components/game/shading/drawing-layer';
import type {
    ShadingDrawingTool,
    ShadingStroke,
} from '@/components/game/shading/drawing-layer';
import { simplifyPolyline } from '@/lib/shading/coords';
import { validateDrawingWithFallback } from '@/lib/shading/workers';
import type {
    Point,
    ShadingDefinition,
    ShadingGameResultSummary,
    ValidationResult,
} from '@/types/shading';

const MAX_UNDO_STEPS = 50;

type DrawingState = {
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
    | { type: 'reset' };

function drawingReducer(
    state: DrawingState,
    action: DrawingAction,
): DrawingState {
    switch (action.type) {
        case 'start':
            return { ...state, activeStroke: action.stroke };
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
    }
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
    onCheck?: (event: ShadingCheckEvent) => Promise<void> | void;
    onComplete?: (completion: ShadingCompletion) => void;
};

export function useShadingRuntime({
    definition,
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
    const [tool, setToolState] = useState<ShadingDrawingTool>('brush');
    const [selectedColor, setSelectedColor] = useState(initialColor);
    const [brushSize, setBrushSize] = useState(
        definition.settings.defaultBrushSize,
    );
    const [validationResult, setValidationResult] =
        useState<ValidationResult | null>(null);
    const [checking, setChecking] = useState(false);
    const [maskLoading, setMaskLoading] = useState(true);
    const [runtimeError, setRuntimeError] = useState<string | null>(null);
    const [hintRegionKey, setHintRegionKey] = useState<string | null>(null);
    const [hintCount, setHintCount] = useState(0);
    const [retryCount, setRetryCount] = useState(0);
    const [undoCount, setUndoCount] = useState(0);
    const [redoCount, setRedoCount] = useState(0);
    const [checkSequence, setCheckSequence] = useState(0);
    const maskDataRef = useRef<ImageData | null>(null);
    const maskPromiseRef = useRef<Promise<ImageData> | null>(null);
    const activeStrokeRef = useRef<ShadingStroke | null>(null);
    const completionNotifiedRef = useRef(false);
    const onCheckRef = useRef(onCheck);
    const onCompleteRef = useRef(onComplete);

    useEffect(() => {
        onCheckRef.current = onCheck;
    }, [onCheck]);

    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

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
            .catch((error: unknown) => {
                if (active) {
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

    const beginStroke = useCallback(
        (point: Point): void => {
            if (checking || validationResult?.completed) {
                return;
            }

            const stroke: ShadingStroke = {
                id: createStrokeId(),
                tool,
                color: selectedColor,
                brushSize,
                points: [point],
            };
            activeStrokeRef.current = stroke;
            dispatch({ type: 'start', stroke });
        },
        [brushSize, checking, selectedColor, tool, validationResult?.completed],
    );

    const appendStrokePoint = useCallback((point: Point): void => {
        const activeStroke = activeStrokeRef.current;

        if (!activeStroke) {
            return;
        }

        const previous = activeStroke.points[activeStroke.points.length - 1];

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
    }, []);

    const finishStroke = useCallback((): void => {
        const activeStroke = activeStrokeRef.current;
        activeStrokeRef.current = null;

        if (!activeStroke) {
            dispatch({ type: 'finish', stroke: null });

            return;
        }

        const points =
            activeStroke.points.length > 2
                ? simplifyPolyline(activeStroke.points, 0.65)
                : activeStroke.points;
        dispatch({
            type: 'finish',
            stroke: { ...activeStroke, points },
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
    }, []);

    const showHint = useCallback((): void => {
        if (!definition.settings.allowHints) {
            return;
        }

        const failedKey = validationResult?.regions.find(
            (region) => !region.passed,
        )?.regionKey;
        const regionKey =
            failedKey ??
            definition.regions.find((region) => region.required)?.key ??
            definition.regions[0]?.key ??
            null;
        setHintRegionKey(regionKey);
        setHintCount((count) => count + 1);
    }, [
        definition.regions,
        definition.settings.allowHints,
        validationResult?.regions,
    ]);

    const dismissHint = useCallback((): void => {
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
        selectedColor,
        brushSize,
        validationResult,
        checking,
        maskLoading,
        runtimeError,
        hintRegionKey,
        hintCount,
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
        setTool,
        setSelectedColor,
        setBrushSize,
        undo,
        redo,
        reset,
        showHint,
        dismissHint,
        check,
    };
}
