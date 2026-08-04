export type HintDemoPoint = {
    x: number;
    y: number;
};

export type TweenHandle = {
    cancel: () => void;
    finished: Promise<void>;
};

export function easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
}

export function lerpPoint(
    from: HintDemoPoint,
    to: HintDemoPoint,
    t: number,
): HintDemoPoint {
    return {
        x: lerp(from.x, to.x, t),
        y: lerp(from.y, to.y, t),
    };
}

export function rectCenter(rect: DOMRect): HintDemoPoint {
    return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
    };
}

/**
 * Runs a 0→1 tween on requestAnimationFrame. Resolves when complete or cancelled.
 */
export function animateTween(options: {
    durationMs: number;
    onUpdate: (progress: number) => void;
    easing?: (t: number) => number;
}): TweenHandle {
    const easing = options.easing ?? easeInOutCubic;
    let frameId = 0;
    let cancelled = false;
    let resolveFinished: () => void = () => {};

    const finished = new Promise<void>((resolve) => {
        resolveFinished = resolve;
    });

    const start = performance.now();
    const schedule =
        globalThis.requestAnimationFrame?.bind(globalThis) ??
        ((callback: FrameRequestCallback): number =>
            globalThis.setTimeout(
                () => callback(performance.now()),
                16,
            ) as unknown as number);
    const cancelSchedule =
        globalThis.cancelAnimationFrame?.bind(globalThis) ??
        ((id: number): void => {
            globalThis.clearTimeout(id);
        });

    const tick = (now: number): void => {
        if (cancelled) {
            resolveFinished();

            return;
        }

        const raw = Math.min(1, (now - start) / Math.max(1, options.durationMs));
        options.onUpdate(easing(raw));

        if (raw < 1) {
            frameId = schedule(tick);

            return;
        }

        resolveFinished();
    };

    frameId = schedule(tick);

    return {
        cancel: () => {
            if (cancelled) {
                return;
            }

            cancelled = true;
            cancelSchedule(frameId);
            resolveFinished();
        },
        finished,
    };
}

export function waitMs(ms: number): TweenHandle {
    let timeoutId: ReturnType<typeof globalThis.setTimeout> | undefined;
    let cancelled = false;
    let resolveFinished: () => void = () => {};

    const finished = new Promise<void>((resolve) => {
        resolveFinished = resolve;
    });

    timeoutId = globalThis.setTimeout(() => {
        if (!cancelled) {
            resolveFinished();
        }
    }, ms);

    return {
        cancel: () => {
            if (cancelled) {
                return;
            }

            cancelled = true;

            if (timeoutId !== undefined) {
                globalThis.clearTimeout(timeoutId);
            }

            resolveFinished();
        },
        finished,
    };
}

/**
 * Tracks active tween handles so demos can cancel on unmount / re-entry.
 */
export function createHintDemoController() {
    const handles = new Set<TweenHandle>();

    const track = <T extends TweenHandle>(handle: T): T => {
        handles.add(handle);
        void handle.finished.then(() => {
            handles.delete(handle);
        });

        return handle;
    };

    return {
        tween(options: Parameters<typeof animateTween>[0]): TweenHandle {
            return track(animateTween(options));
        },
        wait(ms: number): TweenHandle {
            return track(waitMs(ms));
        },
        cancelAll(): void {
            for (const handle of handles) {
                handle.cancel();
            }

            handles.clear();
        },
    };
}

export type HintDemoController = ReturnType<typeof createHintDemoController>;

type MatchingDemoOverlayState = {
    position: HintDemoPoint;
    hand: HintDemoPoint;
};

/**
 * Pure matching drag demo — animates source → target then holds a highlight.
 * Does not advance game state.
 */
export async function runMatchingDragDemo(options: {
    getSourceRect: () => DOMRect | null;
    getTargetRect: () => DOMRect | null;
    onFrame: (overlay: MatchingDemoOverlayState) => void;
    onHighlight: (active: boolean) => void;
    controller: HintDemoController;
    durationMs?: number;
    holdMs?: number;
}): Promise<void> {
    const sourceRect = options.getSourceRect();
    const targetRect = options.getTargetRect();

    if (!sourceRect || !targetRect) {
        return;
    }

    const from = rectCenter(sourceRect);
    const to = rectCenter(targetRect);

    options.onFrame({ position: from, hand: from });

    const move = options.controller.tween({
        durationMs: options.durationMs ?? 900,
        onUpdate: (progress) => {
            const position = lerpPoint(from, to, progress);
            options.onFrame({ position, hand: position });
        },
    });
    await move.finished;

    options.onHighlight(true);
    await options.controller.wait(options.holdMs ?? 450).finished;
    options.onHighlight(false);
}

/** Builds a ghost polyline string for the first `count` waypoints. */
export function ghostPolylinePoints(
    waypoints: Array<{ x: number; y: number }>,
    count: number,
): string {
    const sliced = waypoints.slice(
        0,
        Math.max(0, Math.min(count, waypoints.length)),
    );

    return sliced.map((point) => `${point.x},${point.y}`).join(' ');
}
