import { Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { ShadingGameLazy } from '@/components/game/shading/ShadingGameLazy';
import {
    isShadingPreviewDataMessage,
    SHADING_PREVIEW_READY,
} from '@/lib/shading/preview-channel';
import type { ShadingDefinition } from '@/types/shading';

type ShadingBuilderPreviewProps = {
    gameName: string;
    channel: string;
};

export default function ShadingBuilderPreview({
    gameName,
    channel,
}: ShadingBuilderPreviewProps) {
    const [definition, setDefinition] = useState<ShadingDefinition | null>(
        null,
    );
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const opener = window.opener;

        if (!opener || !channel) {
            const missingOpenerTimeout = window.setTimeout(() => {
                setError('Open this preview from the shading game builder.');
            }, 0);

            return () => window.clearTimeout(missingOpenerTimeout);
        }

        let maskUrl: string | null = null;
        const timeout = window.setTimeout(() => {
            setError('The preview data did not arrive. Open a new preview.');
        }, 30_000);

        const receivePreview = (event: MessageEvent<unknown>): void => {
            if (
                event.origin !== window.location.origin ||
                event.source !== opener ||
                !isShadingPreviewDataMessage(event.data, channel)
            ) {
                return;
            }

            window.clearTimeout(timeout);

            if (maskUrl) {
                URL.revokeObjectURL(maskUrl);
            }

            maskUrl = URL.createObjectURL(event.data.mask);
            setDefinition({
                ...event.data.definition,
                maskUrl,
            });
            setError(null);
        };

        window.addEventListener('message', receivePreview);
        opener.postMessage(
            {
                type: SHADING_PREVIEW_READY,
                channel,
            },
            window.location.origin,
        );

        return () => {
            window.clearTimeout(timeout);
            window.removeEventListener('message', receivePreview);

            if (maskUrl) {
                URL.revokeObjectURL(maskUrl);
            }
        };
    }, [channel]);

    return (
        <>
            <Head title={`Preview · ${gameName}`} />

            {definition ? (
                <ShadingGameLazy
                    definition={definition}
                    preview
                    onExit={() => window.close()}
                />
            ) : (
                <main className="grid h-dvh place-items-center bg-slate-950 px-6 text-center text-white">
                    <div>
                        <div
                            className="mx-auto size-10 animate-spin rounded-full border-4 border-white/25 border-t-white"
                            aria-hidden="true"
                        />
                        <p className="mt-4 text-lg font-bold">
                            {error ?? 'Preparing draft preview…'}
                        </p>
                    </div>
                </main>
            )}
        </>
    );
}
