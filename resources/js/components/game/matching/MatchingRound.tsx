import {
    DndContext,
    DragOverlay,
    PointerSensor,
    useDraggable,
    useDroppable,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import type {
    DragEndEvent,
    DragStartEvent,
    UniqueIdentifier,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode, Ref } from 'react';
import { HintHand } from '@/components/game/HintHand';
import { matchingShellLayout as layout } from '@/components/game/matching/matching-shell-layout';
import { playSuccess, playWrong } from '@/lib/feedback';
import {
    createHintDemoController,
    runMatchingDragDemo,
} from '@/lib/hint-demo';
import type { HintDemoPoint } from '@/lib/hint-demo';

export const MATCH_SOURCE_ID = 'match-source';

export type MatchingTokenShape = 'circle' | 'natural';

export interface MatchingChoice {
    id: string;
    render: () => ReactNode;
    /** circle for colors/emoji; natural for photos (no circular crop). */
    shape?: MatchingTokenShape;
}

export interface MatchingTarget {
    id: string;
    render: () => ReactNode;
    shape?: MatchingTokenShape;
}

interface MatchingRoundProps {
    target: MatchingTarget;
    choices: MatchingChoice[];
    correctId: string;
    onCorrect: () => void;
    onIncorrect: () => void;
    /** Disable drag while feedback / transition is running. */
    locked?: boolean;
    /** When true, play a show-then-reset drag demo (does not call onCorrect). */
    demoPlaying?: boolean;
    onDemoComplete?: () => void;
}

type TokenSize = 'source' | 'rail' | 'overlay';

function tokenMaxSize(size: TokenSize): string | number {
    if (size === 'source') {
        return layout.source.tokenSize;
    }

    if (size === 'overlay') {
        return layout.overlay.tokenSize;
    }

    return layout.choice.tokenSize;
}

function tokenRingStyle(size: TokenSize): CSSProperties {
    if (size === 'source' || size === 'overlay') {
        return {
            borderWidth: layout.source.ringWidth,
            borderColor: layout.source.ringColor,
            borderStyle: layout.source.ringStyle,
        };
    }

    return {
        borderWidth: layout.choice.ringWidth,
        borderColor: layout.choice.ringColor,
        borderStyle: layout.choice.ringStyle,
    };
}

function tokenBoxStyle(
    size: TokenSize,
    shape: MatchingTokenShape,
): CSSProperties {
    const max = tokenMaxSize(size);
    const ring = tokenRingStyle(size);

    if (shape === 'natural') {
        return {
            maxWidth: max,
            maxHeight: max,
            width: 'auto',
            height: 'auto',
            ...ring,
        };
    }

    return {
        width: max,
        height: max,
        ...ring,
    };
}

function ChoiceToken({
    children,
    size = 'rail',
    shape = 'circle',
    highlighted = false,
    wiggling = false,
    dimmed = false,
}: {
    children: ReactNode;
    size?: TokenSize;
    shape?: MatchingTokenShape;
    highlighted?: boolean;
    wiggling?: boolean;
    dimmed?: boolean;
}) {
    const isNatural = shape === 'natural';

    return (
        <div
            className={`flex items-center justify-center border ${
                isNatural
                    ? 'overflow-visible rounded-2xl'
                    : 'overflow-hidden rounded-full'
            } ${wiggling ? 'animate-wiggle' : ''}`}
            style={{
                ...tokenBoxStyle(size, shape),
                opacity: dimmed ? 0.4 : 1,
                boxShadow: highlighted
                    ? '0 0 0 4px rgba(255, 255, 255, 0.8)'
                    : undefined,
            }}
        >
            {children}
        </div>
    );
}

function DraggableSource({
    target,
    disabled,
    isDragging,
    demoHidden,
    nodeRef,
}: {
    target: MatchingTarget;
    disabled: boolean;
    isDragging: boolean;
    demoHidden?: boolean;
    nodeRef?: Ref<HTMLButtonElement>;
}) {
    const { attributes, listeners, setNodeRef, transform } = useDraggable({
        id: MATCH_SOURCE_ID,
        disabled,
        data: { correctId: target.id },
    });

    const shape = target.shape ?? 'circle';
    const isNatural = shape === 'natural';

    const assignRef = (node: HTMLButtonElement | null): void => {
        setNodeRef(node);

        if (typeof nodeRef === 'function') {
            nodeRef(node);
        } else if (nodeRef) {
            nodeRef.current = node;
        }
    };

    const style: CSSProperties = {
        ...(isNatural
            ? {
                  maxWidth: layout.source.size,
                  maxHeight: layout.source.size,
                  width: 'auto',
                  height: 'auto',
              }
            : {
                  width: layout.source.size,
                  height: layout.source.size,
              }),
        ...(transform
            ? { transform: CSS.Translate.toString(transform), opacity: 0 }
            : isDragging || demoHidden
              ? { opacity: 0 }
              : {}),
    };

    return (
        <button
            ref={assignRef}
            type="button"
            style={style}
            className="relative flex touch-none cursor-grab appearance-none items-center justify-center border-0 bg-transparent p-0 active:cursor-grabbing"
            aria-label="Drag to match"
            {...listeners}
            {...attributes}
        >
            {layout.source.showGuideRing && !isNatural && (
                <div
                    className="absolute inset-0 rounded-full"
                    style={{
                        borderWidth: layout.source.guideRingWidth,
                        borderStyle: 'dashed',
                        borderColor: layout.source.guideRingColor,
                    }}
                />
            )}
            <ChoiceToken
                size="source"
                shape={shape}
                dimmed={disabled && !isDragging && !demoHidden}
            >
                {target.render()}
            </ChoiceToken>
        </button>
    );
}

function DroppableChoice({
    choice,
    wiggling,
    highlighted = false,
    nodeRef,
}: {
    choice: MatchingChoice;
    wiggling: boolean;
    highlighted?: boolean;
    nodeRef?: (node: HTMLDivElement | null) => void;
}) {
    const { setNodeRef, isOver } = useDroppable({
        id: choice.id,
    });

    const assignRef = (node: HTMLDivElement | null): void => {
        setNodeRef(node);
        nodeRef?.(node);
    };

    return (
        <div
            ref={assignRef}
            className="transition-transform duration-200"
            style={{
                transform: isOver || highlighted
                    ? `scale(${layout.choice.hoverScale})`
                    : 'scale(1)',
            }}
        >
            <ChoiceToken
                highlighted={isOver || highlighted}
                wiggling={wiggling}
                shape={choice.shape ?? 'circle'}
            >
                {choice.render()}
            </ChoiceToken>
        </div>
    );
}

type DemoOverlayState = {
    position: HintDemoPoint;
    hand: HintDemoPoint;
};

export function MatchingRound({
    target,
    choices,
    correctId,
    onCorrect,
    onIncorrect,
    locked = false,
    demoPlaying = false,
    onDemoComplete,
}: MatchingRoundProps) {
    const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
    const [wrongId, setWrongId] = useState<string | null>(null);
    const [demoOverlay, setDemoOverlay] = useState<DemoOverlayState | null>(
        null,
    );
    const [demoHighlight, setDemoHighlight] = useState(false);
    const sourceRef = useRef<HTMLButtonElement | null>(null);
    const choiceRefs = useRef(new Map<string, HTMLDivElement>());
    const onDemoCompleteRef = useRef(onDemoComplete);
    onDemoCompleteRef.current = onDemoComplete;

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 8 },
        }),
    );

    const isDragging = activeId === MATCH_SOURCE_ID;
    const inputLocked = locked || demoPlaying;

    useEffect(() => {
        if (!demoPlaying) {
            return;
        }

        const controller = createHintDemoController();
        let cancelled = false;

        void (async () => {
            await runMatchingDragDemo({
                getSourceRect: () =>
                    sourceRef.current?.getBoundingClientRect() ?? null,
                getTargetRect: () =>
                    choiceRefs.current
                        .get(correctId)
                        ?.getBoundingClientRect() ?? null,
                onFrame: (overlay) => {
                    if (!cancelled) {
                        setDemoOverlay(overlay);
                    }
                },
                onHighlight: (active) => {
                    if (!cancelled) {
                        setDemoHighlight(active);
                    }
                },
                controller,
            });

            if (cancelled) {
                return;
            }

            setDemoOverlay(null);
            setDemoHighlight(false);
            onDemoCompleteRef.current?.();
        })();

        return () => {
            cancelled = true;
            controller.cancelAll();
            setDemoOverlay(null);
            setDemoHighlight(false);
        };
    }, [demoPlaying, correctId]);

    const handleDragStart = (event: DragStartEvent): void => {
        if (inputLocked) {
            return;
        }

        setWrongId(null);
        setActiveId(event.active.id);
    };

    const handleDragEnd = (event: DragEndEvent): void => {
        const { over } = event;
        setActiveId(null);

        if (inputLocked || !over) {
            return;
        }

        const droppedOnId = String(over.id);
        const isChoice = choices.some((choice) => choice.id === droppedOnId);

        if (!isChoice) {
            return;
        }

        if (droppedOnId === correctId) {
            playSuccess();
            onCorrect();

            return;
        }

        playWrong();
        setWrongId(droppedOnId);
        onIncorrect();
        window.setTimeout(() => setWrongId(null), 400);
    };

    const handleDragCancel = (): void => {
        setActiveId(null);
    };

    const railStyle: CSSProperties = {
        width: `${layout.rail.widthPercent}%`,
        minWidth: layout.rail.minWidth,
        maxWidth: layout.rail.maxWidth,
        gap: layout.rail.gap,
        paddingLeft: layout.rail.paddingX,
        paddingRight: layout.rail.paddingX,
        ...(layout.rail.showDivider
            ? {
                  borderLeftWidth: layout.rail.dividerWidth,
                  borderLeftStyle: layout.rail.dividerStyle,
                  borderLeftColor: layout.rail.dividerColor,
              }
            : {}),
    };

    return (
        <div className="relative flex min-h-0 w-full flex-1 items-stretch">
            <DndContext
                sensors={sensors}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragCancel={handleDragCancel}
            >
                <div className="flex min-h-0 w-full flex-1 items-stretch">
                    <div className="flex flex-1 items-center justify-center px-6">
                        <DraggableSource
                            target={target}
                            disabled={inputLocked}
                            isDragging={isDragging}
                            demoHidden={demoOverlay !== null}
                            nodeRef={sourceRef}
                        />
                    </div>

                    <div
                        className="mr-[88px] flex h-full min-h-0 flex-col items-center justify-evenly lg:mr-[188px]"
                        style={railStyle}
                        aria-label="Match targets"
                    >
                        {choices.map((choice) => (
                            <DroppableChoice
                                key={choice.id}
                                choice={choice}
                                wiggling={wrongId === choice.id}
                                highlighted={
                                    demoHighlight && choice.id === correctId
                                }
                                nodeRef={(node) => {
                                    if (node) {
                                        choiceRefs.current.set(choice.id, node);
                                    } else {
                                        choiceRefs.current.delete(choice.id);
                                    }
                                }}
                            />
                        ))}
                    </div>
                </div>

                <DragOverlay dropAnimation={null}>
                    {isDragging ? (
                        <ChoiceToken
                            size="overlay"
                            shape={target.shape ?? 'circle'}
                        >
                            {target.render()}
                        </ChoiceToken>
                    ) : null}
                </DragOverlay>
            </DndContext>

            {demoOverlay && (
                <>
                    <div
                        className="pointer-events-none fixed z-50"
                        style={{
                            left: demoOverlay.position.x,
                            top: demoOverlay.position.y,
                            transform: 'translate(-50%, -50%)',
                        }}
                    >
                        <ChoiceToken
                            size="overlay"
                            shape={target.shape ?? 'circle'}
                            highlighted
                        >
                            {target.render()}
                        </ChoiceToken>
                    </div>
                    <HintHand
                        x={demoOverlay.hand.x}
                        y={demoOverlay.hand.y}
                        motionClassName=""
                    />
                </>
            )}
        </div>
    );
}
