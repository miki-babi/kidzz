import { Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import {
    GamePlayProvider,
    type GamePlayData,
} from '@/components/game/game-play-context';
import { TraceLetters } from '@/components/game/games/TraceLetters';
import {
    isTracingPreviewDataMessage,
    TRACING_PREVIEW_READY,
} from '@/lib/tracing/preview-channel';
import type { TracingPlayConfig } from '@/types/tracing';

type TracingBuilderPreviewProps = {
    gameName: string;
    channel: string;
};

const previewStubGame: GamePlayData = {
    id: 0,
    routePath: 'preview',
    name: 'Tracing preview',
    engine: 'tracing',
    hints: [],
    has_hints: true,
    hint_used: false,
    tracing: null,
    voice: null,
};

export default function TracingBuilderPreview({
    gameName,
    channel,
}: TracingBuilderPreviewProps) {
    const [play, setPlay] = useState<TracingPlayConfig | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const opener = window.opener;

        if (!opener || !channel) {
            const missingOpenerTimeout = window.setTimeout(() => {
                setError('Open this preview from the tracing game builder.');
            }, 0);

            return () => window.clearTimeout(missingOpenerTimeout);
        }

        const timeout = window.setTimeout(() => {
            setError('The preview data did not arrive. Open a new preview.');
        }, 30_000);

        const receivePreview = (event: MessageEvent<unknown>): void => {
            if (
                event.origin !== window.location.origin ||
                event.source !== opener ||
                !isTracingPreviewDataMessage(event.data, channel)
            ) {
                return;
            }

            window.clearTimeout(timeout);
            setPlay(event.data.play);
            setError(null);
        };

        window.addEventListener('message', receivePreview);
        opener.postMessage(
            {
                type: TRACING_PREVIEW_READY,
                channel,
            },
            window.location.origin,
        );

        return () => {
            window.clearTimeout(timeout);
            window.removeEventListener('message', receivePreview);
        };
    }, [channel]);

    return (
        <>
            <Head title={`Preview · ${gameName}`} />

            {play && play.rounds.length > 0 ? (
                <GamePlayProvider game={previewStubGame}>
                    <TraceLetters
                        preview
                        gameId="preview"
                        skill="digital-interaction"
                        instruction="Trace the word"
                        rounds={play.rounds}
                        hitRadius={play.settings?.hitRadius ?? 12}
                        hint="Follow the green dots in order along each stroke."
                        onExit={() => window.close()}
                    />
                </GamePlayProvider>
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
