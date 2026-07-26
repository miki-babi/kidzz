import { lazy, Suspense, useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import type { ShadingBuilderState } from '@/lib/shading/builder-store';
import type { StoreApi } from 'zustand/vanilla';

const BuilderCanvas = lazy(() => import('./builder-canvas'));

type ClientBuilderCanvasProps = {
    store: StoreApi<ShadingBuilderState>;
    artworkUrl: string;
    width: number;
    height: number;
};

export function ClientBuilderCanvas(props: ClientBuilderCanvasProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    if (!mounted) {
        return <CanvasSkeleton />;
    }

    return (
        <Suspense fallback={<CanvasSkeleton />}>
            <BuilderCanvas {...props} />
        </Suspense>
    );
}

function CanvasSkeleton() {
    return (
        <div className="flex h-full min-h-80 items-center justify-center rounded-xl border border-border bg-muted/30 p-8">
            <div className="w-full max-w-md space-y-4">
                <Skeleton className="h-6 w-2/5" />
                <Skeleton className="aspect-square w-full" />
            </div>
        </div>
    );
}
