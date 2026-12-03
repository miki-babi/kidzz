import { Head, useHttp } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowLeft,
    ArrowUp,
    Eye,
    MousePointer2,
    Plus,
    Save,
    Trash2,
    Upload,
    Volume2,
} from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useStore } from 'zustand';
import { store as uploadArtwork } from '@/actions/App/Http/Controllers/Tracing/TracingArtworkController';
import { preview as previewDraft } from '@/actions/App/Http/Controllers/Tracing/TracingBuilderController';
import { update as saveDraft } from '@/actions/App/Http/Controllers/Tracing/TracingDraftController';
import { store as publishVersion } from '@/actions/App/Http/Controllers/Tracing/TracingPublishController';
import { store as uploadVoice } from '@/actions/App/Http/Controllers/Tracing/TracingVoiceController';
import { TracingBuilderCanvas } from '@/components/game-builder/tracing/builder-canvas';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
    createTracingBuilderStore,
    getActiveRound,
    getActiveStroke,
} from '@/lib/tracing/builder-store';
import {
    isTracingPreviewReadyMessage,
    TRACING_PREVIEW_DATA,
} from '@/lib/tracing/preview-channel';
import type { TracingPreviewDataMessage } from '@/lib/tracing/preview-channel';
import type { TracingBuilderPayload, TracingPlayConfig } from '@/types/tracing';

type BuilderDraftResponse = {
    draft: TracingBuilderPayload['draft'];
    replaced?: boolean;
};

type PublishedResponse = {
    published: {
        id: number;
        version: number;
    };
    draft: TracingBuilderPayload['draft'];
};

export default function TracingBuilderEdit({
    game,
    draft,
}: TracingBuilderPayload) {
    const storeRef = useRef(createTracingBuilderStore(draft));
    const store = storeRef.current;
    const draftState = useStore(store, (state) => state.draft);
    const activeRoundId = useStore(store, (state) => state.activeRoundId);
    const activeStrokeId = useStore(store, (state) => state.activeStrokeId);
    const selectedWaypointIndex = useStore(
        store,
        (state) => state.selectedWaypointIndex,
    );
    const tool = useStore(store, (state) => state.tool);
    const dirty = useStore(store, (state) => state.dirty);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [previewLoading, setPreviewLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const voiceEnInputRef = useRef<HTMLInputElement>(null);
    const voiceAmInputRef = useRef<HTMLInputElement>(null);

    const uploadRequest = useHttp<
        { round_id: string; artwork: File | null },
        BuilderDraftResponse
    >({ round_id: '', artwork: null });
    const voiceRequest = useHttp<
        {
            round_id: string;
            voice_en: File | null;
            voice_am: File | null;
            clear_en?: boolean;
            clear_am?: boolean;
        },
        BuilderDraftResponse
    >({ round_id: '', voice_en: null, voice_am: null });
    const saveRequest = useHttp<{ payload: string }, BuilderDraftResponse>({
        payload: '',
    });
    const publishRequest = useHttp<Record<string, never>, PublishedResponse>(
        {},
    );

    const activeRound = useMemo(
        () => getActiveRound(draftState, activeRoundId),
        [activeRoundId, draftState],
    );
    const activeStroke = useMemo(
        () => getActiveStroke(activeRound, activeStrokeId),
        [activeRound, activeStrokeId],
    );

    const handleUpload = useCallback(
        async (file: File | null) => {
            if (!file || !activeRoundId) {
                return;
            }

            setError(null);
            setMessage(null);
            uploadRequest.transform(() => ({
                round_id: activeRoundId,
                artwork: file,
            }));

            try {
                const response = await uploadRequest.post(
                    uploadArtwork.url({ game: game.routePath }),
                );
                store.getState().syncDraft(response.draft);
                setMessage(
                    response.replaced
                        ? 'Artwork replaced. Strokes were cleared for this round.'
                        : 'Artwork uploaded.',
                );
            } catch {
                setError(
                    'Unable to upload artwork. Check the image and try again.',
                );
            } finally {
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            }
        },
        [activeRoundId, game.routePath, store, uploadRequest],
    );

    const handleVoiceUpload = useCallback(
        async (file: File | null, locale: 'en' | 'am') => {
            if (!file || !activeRoundId) {
                return;
            }

            setError(null);
            setMessage(null);
            voiceRequest.transform(() => ({
                round_id: activeRoundId,
                voice_en: locale === 'en' ? file : null,
                voice_am: locale === 'am' ? file : null,
            }));

            try {
                const response = await voiceRequest.post(
                    uploadVoice.url({ game: game.routePath }),
                );
                store.getState().syncDraft(response.draft);
                setMessage(
                    locale === 'en'
                        ? 'English round voice uploaded.'
                        : 'Amharic round voice uploaded.',
                );
            } catch {
                setError(
                    'Unable to upload round voice. Use an MP3 file and try again.',
                );
            } finally {
                const input =
                    locale === 'en'
                        ? voiceEnInputRef.current
                        : voiceAmInputRef.current;

                if (input) {
                    input.value = '';
                }
            }
        },
        [activeRoundId, game.routePath, store, voiceRequest],
    );

    const handleVoiceClear = useCallback(
        async (locale: 'en' | 'am') => {
            if (!activeRoundId) {
                return;
            }

            setError(null);
            setMessage(null);
            voiceRequest.transform(() => ({
                round_id: activeRoundId,
                voice_en: null,
                voice_am: null,
                clear_en: locale === 'en',
                clear_am: locale === 'am',
            }));

            try {
                const response = await voiceRequest.post(
                    uploadVoice.url({ game: game.routePath }),
                );
                store.getState().syncDraft(response.draft);
                setMessage(
                    locale === 'en'
                        ? 'English round voice removed.'
                        : 'Amharic round voice removed.',
                );
            } catch {
                setError('Unable to remove the round voice. Try again.');
            }
        },
        [activeRoundId, game.routePath, store, voiceRequest],
    );

    const handleSave = useCallback(async () => {
        const current = store.getState().draft;
        setError(null);
        setMessage(null);
        saveRequest.transform(() => ({
            payload: JSON.stringify({
                revision: current.revision,
                settings: current.settings,
                rounds: current.rounds.map((round) => ({
                    id: round.id,
                    label: round.label,
                    sortOrder: round.sortOrder,
                    strokes: round.strokes,
                })),
            }),
        }));

        try {
            const response = await saveRequest.post(
                saveDraft.url({ game: game.routePath }),
                {
                    onError: (errors) => {
                        const first = Object.values(errors)[0];
                        const value = Array.isArray(first) ? first[0] : first;

                        if (typeof value === 'string' && value.length > 0) {
                            setError(value);
                        }
                    },
                    onHttpException: (httpResponse) => {
                        if (httpResponse.status === 409) {
                            setError(
                                'Draft changed elsewhere. Reload and try again.',
                            );
                        }
                    },
                },
            );
            store.getState().syncDraft(response.draft);
            setMessage('Draft saved.');
        } catch {
            if (!error) {
                setError('Unable to save the tracing draft.');
            }
        }
    }, [error, game.routePath, saveRequest, store]);

    const handlePublish = useCallback(async () => {
        setError(null);
        setMessage(null);

        try {
            const response = await publishRequest.post(
                publishVersion.url({ game: game.routePath }),
                {
                    onError: (errors) => {
                        const first = Object.values(errors)[0];
                        const value = Array.isArray(first) ? first[0] : first;

                        if (typeof value === 'string' && value.length > 0) {
                            setError(value);
                        }
                    },
                },
            );
            store.getState().syncDraft(response.draft);
            setMessage(`Published version ${response.published.version}.`);
        } catch {
            if (!error) {
                setError(
                    'Unable to publish. Fix validation issues and try again.',
                );
            }
        }
    }, [error, game.routePath, publishRequest, store]);

    const handlePreview = useCallback(() => {
        const current = store.getState().draft;

        if (current.rounds.length === 0) {
            setError('Add at least one round before previewing.');

            return;
        }

        for (const round of current.rounds) {
            if (!round.previewArtworkUrl) {
                setError(
                    `Upload artwork for "${round.label}" before previewing.`,
                );

                return;
            }

            if (round.strokes.length === 0) {
                setError(
                    `Add at least one stroke to "${round.label}" before previewing.`,
                );

                return;
            }

            for (const stroke of round.strokes) {
                if (stroke.waypoints.length < 2) {
                    setError(
                        `Each stroke in "${round.label}" needs at least two waypoints.`,
                    );

                    return;
                }
            }
        }

        const channel = crypto.randomUUID();
        const previewWindow = window.open(
            previewDraft.url({ game: game.routePath }, { query: { channel } }),
            '_blank',
        );

        if (!previewWindow) {
            setError('Allow pop-ups to open the draft preview in a new tab.');

            return;
        }

        const play: TracingPlayConfig = {
            gameVersionId: current.id,
            version: current.version,
            settings: {
                hitRadius: current.settings.hitRadius,
            },
            rounds: current.rounds.map((round) => ({
                id: round.id,
                label: round.label,
                voice: round.voice,
                artworkUrl: round.previewArtworkUrl,
                artworkPath: round.previewArtworkPath,
                width: round.width ?? 512,
                height: round.height ?? 512,
                viewBox: [0, 0, 100, 100],
                strokes: round.strokes,
            })),
        };

        let previewReady = false;
        let previewPayload: TracingPreviewDataMessage | null = null;
        const sendPreview = (): void => {
            if (!previewReady || !previewPayload || previewWindow.closed) {
                return;
            }

            previewWindow.postMessage(previewPayload, window.location.origin);
            window.removeEventListener('message', receivePreviewReady);
            window.clearTimeout(channelTimeout);
            setPreviewLoading(false);
        };
        const receivePreviewReady = (event: MessageEvent<unknown>): void => {
            if (
                event.origin !== window.location.origin ||
                event.source !== previewWindow ||
                !isTracingPreviewReadyMessage(event.data, channel)
            ) {
                return;
            }

            previewReady = true;
            sendPreview();
        };
        const channelTimeout = window.setTimeout(() => {
            window.removeEventListener('message', receivePreviewReady);
            setPreviewLoading(false);
        }, 120_000);

        window.addEventListener('message', receivePreviewReady);
        setPreviewLoading(true);
        setError(null);
        setMessage(null);

        previewPayload = {
            type: TRACING_PREVIEW_DATA,
            channel,
            play,
        };
        sendPreview();
        previewWindow.focus();
    }, [game.routePath, store]);

    const busy =
        uploadRequest.processing ||
        voiceRequest.processing ||
        saveRequest.processing ||
        publishRequest.processing ||
        previewLoading;

    return (
        <>
            <Head title={`Tracing builder · ${game.name}`} />
            <div className="min-h-dvh bg-slate-50 text-slate-900">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
                        <div className="flex items-center gap-3">
                            <Button variant="ghost" size="sm" asChild>
                                <a href="/admin">
                                    <ArrowLeft className="size-4" />
                                    Admin
                                </a>
                            </Button>
                            <div>
                                <h1 className="text-lg font-semibold">
                                    {game.name}
                                </h1>
                                <p className="text-xs text-muted-foreground">
                                    Tracing builder · draft v
                                    {draftState.version} · rev{' '}
                                    {draftState.revision}
                                    {dirty ? ' · unsaved' : ''}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={busy}
                                onClick={() => void handleSave()}
                            >
                                <Save className="size-4" />
                                Save draft
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={busy}
                                onClick={handlePreview}
                            >
                                <Eye className="size-4" />
                                {previewLoading ? 'Preparing…' : 'Preview'}
                            </Button>
                            <Button
                                size="sm"
                                disabled={busy}
                                onClick={() => void handlePublish()}
                            >
                                Publish
                            </Button>
                        </div>
                    </div>
                </header>

                <main className="mx-auto grid max-w-7xl gap-4 px-4 py-4 lg:grid-cols-[280px_minmax(0,1fr)_280px]">
                    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-3">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-semibold">Rounds</h2>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => store.getState().addRound()}
                            >
                                <Plus className="size-4" />
                                Add
                            </Button>
                        </div>
                        <div className="space-y-2">
                            {draftState.rounds.map((round) => (
                                <div
                                    key={round.id}
                                    className={`rounded-lg border p-2 ${
                                        round.id === activeRoundId
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-slate-200'
                                    }`}
                                >
                                    <button
                                        type="button"
                                        className="w-full text-left text-sm font-medium"
                                        onClick={() =>
                                            store
                                                .getState()
                                                .setActiveRound(round.id)
                                        }
                                    >
                                        {round.label}
                                    </button>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {round.previewArtworkUrl
                                            ? `${round.strokes.length} stroke(s)`
                                            : 'No artwork'}
                                    </p>
                                    <div className="mt-2 flex gap-1">
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            onClick={() =>
                                                store
                                                    .getState()
                                                    .moveRound(round.id, -1)
                                            }
                                        >
                                            <ArrowUp className="size-3.5" />
                                        </Button>
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            onClick={() =>
                                                store
                                                    .getState()
                                                    .moveRound(round.id, 1)
                                            }
                                        >
                                            <ArrowDown className="size-3.5" />
                                        </Button>
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            onClick={() =>
                                                store
                                                    .getState()
                                                    .removeRound(round.id)
                                            }
                                        >
                                            <Trash2 className="size-3.5" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-3">
                        {(message || error) && (
                            <Alert variant={error ? 'destructive' : 'default'}>
                                <AlertTitle>
                                    {error ? 'Error' : 'Saved'}
                                </AlertTitle>
                                <AlertDescription>
                                    {error ?? message}
                                </AlertDescription>
                            </Alert>
                        )}

                        <div className="rounded-xl border border-slate-200 bg-white p-3">
                            <div className="mb-3 flex flex-wrap items-end gap-3">
                                <div className="grow space-y-1">
                                    <Label htmlFor="round-label">
                                        Round label
                                    </Label>
                                    <Input
                                        id="round-label"
                                        value={activeRound?.label ?? ''}
                                        disabled={!activeRound}
                                        onChange={(event) => {
                                            if (!activeRound) {
                                                return;
                                            }

                                            store
                                                .getState()
                                                .updateRoundLabel(
                                                    activeRound.id,
                                                    event.target.value,
                                                );
                                        }}
                                    />
                                </div>
                                <div>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        className="hidden"
                                        onChange={(event) => {
                                            void handleUpload(
                                                event.target.files?.[0] ?? null,
                                            );
                                        }}
                                    />
                                    <Button
                                        variant="outline"
                                        disabled={!activeRound || busy}
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                    >
                                        <Upload className="size-4" />
                                        Upload image
                                    </Button>
                                </div>
                                <Button
                                    variant={
                                        tool === 'place' ? 'default' : 'outline'
                                    }
                                    size="sm"
                                    onClick={() =>
                                        store.getState().setTool('place')
                                    }
                                >
                                    Place points
                                </Button>
                                <Button
                                    variant={
                                        tool === 'select'
                                            ? 'default'
                                            : 'outline'
                                    }
                                    size="sm"
                                    onClick={() =>
                                        store.getState().setTool('select')
                                    }
                                >
                                    <MousePointer2 className="size-4" />
                                    Select
                                </Button>
                            </div>

                            <div className="aspect-square w-full">
                                <TracingBuilderCanvas
                                    round={activeRound}
                                    activeStroke={activeStroke}
                                    selectedWaypointIndex={
                                        selectedWaypointIndex
                                    }
                                    tool={tool}
                                    onAddWaypoint={(point) => {
                                        if (!activeRound || !activeStroke) {
                                            return;
                                        }

                                        store
                                            .getState()
                                            .addWaypoint(
                                                activeRound.id,
                                                activeStroke.id,
                                                point,
                                            );
                                    }}
                                    onSelectWaypoint={(index) =>
                                        store
                                            .getState()
                                            .setSelectedWaypoint(index)
                                    }
                                    onMoveWaypoint={(index, point) => {
                                        if (!activeRound || !activeStroke) {
                                            return;
                                        }

                                        store
                                            .getState()
                                            .updateWaypoint(
                                                activeRound.id,
                                                activeStroke.id,
                                                index,
                                                point,
                                            );
                                    }}
                                />
                            </div>
                        </div>
                        {activeRound && (
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                                <div className="mb-2 flex items-center gap-2">
                                    <Volume2 className="size-4 text-muted-foreground" />
                                    <h2 className="text-sm font-semibold">
                                        Voice prompt
                                    </h2>
                                </div>
                                <p className="mb-3 text-xs text-muted-foreground">
                                    MP3 played when this round starts — uploads
                                    instantly, like the other game engines.
                                </p>

                                <input
                                    ref={voiceEnInputRef}
                                    type="file"
                                    accept="audio/mpeg,audio/mp3,.mp3"
                                    className="hidden"
                                    onChange={(event) => {
                                        void handleVoiceUpload(
                                            event.target.files?.[0] ?? null,
                                            'en',
                                        );
                                    }}
                                />
                                <input
                                    ref={voiceAmInputRef}
                                    type="file"
                                    accept="audio/mpeg,audio/mp3,.mp3"
                                    className="hidden"
                                    onChange={(event) => {
                                        void handleVoiceUpload(
                                            event.target.files?.[0] ?? null,
                                            'am',
                                        );
                                    }}
                                />

                                <div className="space-y-3">
                                    {(
                                        [
                                            ['en', 'English', voiceEnInputRef],
                                            ['am', 'Amharic', voiceAmInputRef],
                                        ] as const
                                    ).map(([locale, label, inputRef]) => {
                                        const clipUrl =
                                            activeRound.voice?.[locale] ?? null;

                                        return (
                                            <div
                                                key={locale}
                                                className="space-y-1.5"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <Label>{label}</Label>
                                                    <div className="flex items-center gap-1">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            disabled={busy}
                                                            onClick={() =>
                                                                inputRef.current?.click()
                                                            }
                                                        >
                                                            <Upload className="size-3.5" />
                                                            {clipUrl
                                                                ? 'Replace'
                                                                : 'Upload'}
                                                        </Button>
                                                        {clipUrl && (
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                disabled={busy}
                                                                className="text-muted-foreground hover:text-destructive"
                                                                onClick={() =>
                                                                    void handleVoiceClear(
                                                                        locale,
                                                                    )
                                                                }
                                                            >
                                                                <Trash2 className="size-3.5" />
                                                                Clear
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                                {clipUrl ? (
                                                    <audio
                                                        controls
                                                        preload="none"
                                                        src={clipUrl}
                                                        className="h-9 w-full"
                                                    />
                                                ) : (
                                                    <p className="rounded-md border border-dashed border-slate-200 px-3 py-2 text-xs text-muted-foreground">
                                                        No clip uploaded yet.
                                                    </p>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {voiceRequest.processing && (
                                    <p className="mt-2 text-xs text-muted-foreground">
                                        Uploading…
                                        {voiceRequest.progress
                                            ? ` ${Math.round(voiceRequest.progress.percentage ?? 0)}%`
                                            : ''}
                                    </p>
                                )}
                            </div>
                        )}
                    </section>

                    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-3">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-semibold">Strokes</h2>
                            <Button
                                size="sm"
                                variant="outline"
                                disabled={!activeRound}
                                onClick={() => {
                                    if (!activeRound) {
                                        return;
                                    }

                                    store.getState().addStroke(activeRound.id);
                                }}
                            >
                                <Plus className="size-4" />
                                Add
                            </Button>
                        </div>

                        <div className="space-y-2">
                            {(activeRound?.strokes ?? []).map(
                                (stroke, index) => (
                                    <div
                                        key={stroke.id}
                                        role="button"
                                        tabIndex={0}
                                        className={`cursor-pointer rounded-lg border p-2 text-left ${
                                            stroke.id === activeStrokeId
                                                ? 'border-blue-500 bg-blue-50'
                                                : 'border-slate-200'
                                        }`}
                                        onClick={() =>
                                            store
                                                .getState()
                                                .setActiveStroke(stroke.id)
                                        }
                                        onKeyDown={(event) => {
                                            if (
                                                event.key === 'Enter' ||
                                                event.key === ' '
                                            ) {
                                                event.preventDefault();
                                                store
                                                    .getState()
                                                    .setActiveStroke(stroke.id);
                                            }
                                        }}
                                    >
                                        <p className="text-sm font-medium">
                                            Stroke {index + 1}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {stroke.waypoints.length}{' '}
                                            waypoint(s)
                                        </p>
                                        <div
                                            className="mt-2 flex items-center gap-2"
                                            onClick={(event) =>
                                                event.stopPropagation()
                                            }
                                            onKeyDown={(event) =>
                                                event.stopPropagation()
                                            }
                                        >
                                            <Label className="text-xs">
                                                Width
                                            </Label>
                                            <Input
                                                type="number"
                                                min={4}
                                                max={40}
                                                value={stroke.width}
                                                className="h-8 w-20"
                                                onChange={(event) => {
                                                    if (!activeRound) {
                                                        return;
                                                    }

                                                    store
                                                        .getState()
                                                        .setStrokeWidth(
                                                            activeRound.id,
                                                            stroke.id,
                                                            Number(
                                                                event.target
                                                                    .value,
                                                            ),
                                                        );
                                                }}
                                            />
                                        </div>
                                        <div
                                            className="mt-2 flex gap-1"
                                            onClick={(event) =>
                                                event.stopPropagation()
                                            }
                                            onKeyDown={(event) =>
                                                event.stopPropagation()
                                            }
                                        >
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                onClick={() => {
                                                    if (!activeRound) {
                                                        return;
                                                    }

                                                    store
                                                        .getState()
                                                        .moveStroke(
                                                            activeRound.id,
                                                            stroke.id,
                                                            -1,
                                                        );
                                                }}
                                            >
                                                <ArrowUp className="size-3.5" />
                                            </Button>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                onClick={() => {
                                                    if (!activeRound) {
                                                        return;
                                                    }

                                                    store
                                                        .getState()
                                                        .moveStroke(
                                                            activeRound.id,
                                                            stroke.id,
                                                            1,
                                                        );
                                                }}
                                            >
                                                <ArrowDown className="size-3.5" />
                                            </Button>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                onClick={() => {
                                                    if (!activeRound) {
                                                        return;
                                                    }

                                                    store
                                                        .getState()
                                                        .removeStroke(
                                                            activeRound.id,
                                                            stroke.id,
                                                        );
                                                }}
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                            {selectedWaypointIndex !== null &&
                                                stroke.id ===
                                                    activeStrokeId && (
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => {
                                                            if (
                                                                !activeRound ||
                                                                selectedWaypointIndex ===
                                                                    null
                                                            ) {
                                                                return;
                                                            }

                                                            store
                                                                .getState()
                                                                .removeWaypoint(
                                                                    activeRound.id,
                                                                    stroke.id,
                                                                    selectedWaypointIndex,
                                                                );
                                                        }}
                                                    >
                                                        Delete point
                                                    </Button>
                                                )}
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>

                        <Separator />

                        <div className="space-y-1">
                            <Label htmlFor="hit-radius">Hit radius</Label>
                            <Input
                                id="hit-radius"
                                type="number"
                                min={4}
                                max={40}
                                value={draftState.settings.hitRadius}
                                onChange={(event) =>
                                    store
                                        .getState()
                                        .setHitRadius(
                                            Number(event.target.value),
                                        )
                                }
                            />
                        </div>
                    </section>
                </main>
            </div>
        </>
    );
}
