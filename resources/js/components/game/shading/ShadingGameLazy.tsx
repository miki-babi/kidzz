import { lazy, Suspense, useSyncExternalStore } from 'react';
import { loadKonvaGame } from '@/components/game/shading/load-konva';
import type { ShadingGameProps } from '@/components/game/shading/ShadingGame';

const LazyShadingGame = lazy(loadKonvaGame);

function subscribeToClientState(): () => void {
    return () => undefined;
}

function ShadingGameSkeleton() {
    return (
        <div
            className="flex h-dvh w-full items-center justify-center overflow-hidden kid-game-shell-bg px-4"
            style={{ backgroundImage: 'url(/asset/game-bg.png)' }}
            role="status"
            aria-label="Loading shading game"
        >
            <div className="grid h-[72dvh] w-full max-w-6xl grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="rounded-3xl border-4 border-white/70 bg-white/70 shadow-lg motion-safe:animate-pulse" />
                <div className="flex flex-col gap-4">
                    <div className="h-28 rounded-3xl bg-white/70 shadow-lg motion-safe:animate-pulse" />
                    <div className="h-48 rounded-3xl bg-white/70 shadow-lg motion-safe:animate-pulse" />
                    <div className="h-20 rounded-3xl bg-white/70 shadow-lg motion-safe:animate-pulse" />
                </div>
            </div>
            <span className="sr-only">Loading shading game…</span>
        </div>
    );
}

export function ShadingGameLazy(props: ShadingGameProps) {
    const mounted = useSyncExternalStore(
        subscribeToClientState,
        () => true,
        () => false,
    );

    if (!mounted) {
        return <ShadingGameSkeleton />;
    }

    return (
        <Suspense fallback={<ShadingGameSkeleton />}>
            <LazyShadingGame
                key={`${props.definition.version}:${props.definition.maskUrl}:${props.definition.width}x${props.definition.height}`}
                {...props}
            />
        </Suspense>
    );
}

export default ShadingGameLazy;
