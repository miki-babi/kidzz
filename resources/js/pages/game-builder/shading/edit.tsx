import { Head, useHttp } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowDown,
    ArrowUp,
    Brush,
    Check,
    CircleOff,
    Eraser,
    Eye,
    FileImage,
    Hand,
    MousePointer2,
    Palette,
    Plus,
    Redo2,
    Save,
    Settings2,
    Sparkles,
    Trash2,
    Undo2,
    Upload,
    Volume2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { useStore } from 'zustand';
import { store as uploadArtwork } from '@/actions/App/Http/Controllers/Shading/ShadingArtworkController';
import { preview as previewDraft } from '@/actions/App/Http/Controllers/Shading/ShadingBuilderController';
import { update as saveDraft } from '@/actions/App/Http/Controllers/Shading/ShadingDraftController';
import { store as publishVersion } from '@/actions/App/Http/Controllers/Shading/ShadingPublishController';
import { store as uploadReference } from '@/actions/App/Http/Controllers/Shading/ShadingReferenceController';
import { ClientBuilderCanvas } from '@/components/game-builder/shading/client-builder-canvas';
import { ShadingVoicePanel } from '@/components/game-builder/shading/voice-panel';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
    generateMaskWithFallback,
    inspectExactMask,
    MAX_PLAYER_PALETTE_COLORS,
    paletteSelectOptions,
    rgbaToPngBlob,
} from '@/lib/shading';
import { createShadingBuilderStore } from '@/lib/shading/builder-store';
import {
    isShadingPreviewReadyMessage,
    SHADING_PREVIEW_DATA,
} from '@/lib/shading/preview-channel';
import type { ShadingPreviewDataMessage } from '@/lib/shading/preview-channel';
import type {
    BuilderMode,
    BuilderTool,
    EditorRegion,
    ShadingBuilderPayload,
} from '@/types/shading';

type BuilderDraftResponse = {
    draft: ShadingBuilderPayload['draft'];
    replaced?: boolean;
};

type PublishedResponse = {
    published: {
        id: number;
        version: number;
        difficultyScore: number;
        difficultyLevel: number;
    };
    draft: ShadingBuilderPayload['draft'];
};

type SaveRegionForm = {
    key: string;
    name: string;
    mask_color: string;
    target_color: string;
    required: boolean;
    required_coverage: number;
    color_tolerance: number;
    hint: string | null;
    points: number;
    sort_order: number;
    pixel_count?: number;
};

type SaveForm = {
    payload: string;
    mask: File | null;
};

const MODES: Array<{
    value: BuilderMode;
    label: string;
    icon: typeof FileImage;
}> = [
    { value: 'artwork', label: 'Artwork', icon: FileImage },
    { value: 'regions', label: 'Regions', icon: Brush },
    { value: 'rules', label: 'Rules', icon: Settings2 },
    { value: 'rewards', label: 'Rewards', icon: Sparkles },
    { value: 'voice', label: 'Voice', icon: Volume2 },
];

const TOOLS: Array<{
    value: BuilderTool;
    label: string;
    icon: typeof MousePointer2;
}> = [
    { value: 'select', label: 'Select', icon: MousePointer2 },
    { value: 'polygon', label: 'Polygon', icon: Palette },
    { value: 'brush', label: 'Brush', icon: Brush },
    { value: 'eraser', label: 'Eraser', icon: Eraser },
    { value: 'pan', label: 'Pan', icon: Hand },
];

function regionPayload(region: EditorRegion): SaveRegionForm {
    return {
        key: region.key,
        name: region.name,
        mask_color: region.maskColor,
        target_color: region.targetColor,
        required: region.required,
        required_coverage: region.requiredCoverage,
        color_tolerance: region.colorTolerance,
        hint: region.hint,
        points: region.points,
        sort_order: region.sortOrder,
    };
}

function draftSnapshot(draft: ShadingBuilderPayload['draft']) {
    const metadataByKey = new Map(
        (draft.regions ?? []).map((region) => [region.key, region]),
    );

    const regions: EditorRegion[] = (draft.editorState.regions ?? []).map(
        (editorRegion) => {
            const meta = metadataByKey.get(editorRegion.key);

            if (!meta) {
                return {
                    key: editorRegion.key,
                    name: editorRegion.name ?? editorRegion.key,
                    maskColor: editorRegion.maskColor ?? '#010000',
                    targetColor: editorRegion.targetColor ?? '#ef4444',
                    required: editorRegion.required ?? true,
                    requiredCoverage: editorRegion.requiredCoverage ?? 0.8,
                    colorTolerance: editorRegion.colorTolerance ?? 40,
                    hint: editorRegion.hint ?? null,
                    points: editorRegion.points ?? 10,
                    sortOrder: editorRegion.sortOrder ?? 0,
                    commands: editorRegion.commands ?? [],
                };
            }

            return {
                key: meta.key,
                name: meta.name,
                maskColor: meta.maskColor,
                targetColor: meta.targetColor,
                required: meta.required,
                requiredCoverage: meta.requiredCoverage,
                colorTolerance: meta.colorTolerance,
                hint: meta.hint,
                points: meta.points,
                sortOrder: meta.sortOrder,
                commands: editorRegion.commands ?? [],
            };
        },
    );

    return {
        regions,
        settings: draft.settings,
        rewards: draft.rewards,
    };
}

export default function ShadingBuilderEdit({
    game,
    draft,
}: ShadingBuilderPayload) {
    const store = useMemo(
        () =>
            createShadingBuilderStore({
                ...draftSnapshot(draft),
                revision: draft.revision,
            }),
        [draft],
    );
    const fileInputRef = useRef<HTMLInputElement>(null);
    const referenceFileInputRef = useRef<HTMLInputElement>(null);
    const [assets, setAssets] = useState({
        width: draft.width,
        height: draft.height,
        originalArtworkUrl: draft.originalArtworkUrl,
        previewArtworkUrl: draft.previewArtworkUrl,
        thumbnailUrl: draft.thumbnailUrl,
        maskUrl: draft.maskUrl,
        referenceImageUrl: draft.referenceImageUrl,
    });
    const [isGeneratingMask, setIsGeneratingMask] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [hasRevisionConflict, setHasRevisionConflict] = useState(false);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [published, setPublished] = useState<
        PublishedResponse['published'] | null
    >(null);

    const mode = useStore(store, (state) => state.mode);
    const tool = useStore(store, (state) => state.tool);
    const regions = useStore(store, (state) => state.regions);
    const settings = useStore(store, (state) => state.settings);
    const rewards = useStore(store, (state) => state.rewards);
    const selectedRegionKey = useStore(
        store,
        (state) => state.selectedRegionKey,
    );
    const dirty = useStore(store, (state) => state.dirty);
    const revision = useStore(store, (state) => state.revision);
    const overlaps = useStore(store, (state) => state.overlaps);
    const historyCount = useStore(store, (state) => state.history.length);
    const futureCount = useStore(store, (state) => state.future.length);

    const selectedRegion = regions.find(
        (region) => region.key === selectedRegionKey,
    );

    const uploadRequest = useHttp<
        { artwork: File | null },
        BuilderDraftResponse
    >({ artwork: null });
    const uploadReferenceRequest = useHttp<
        { reference: File | null },
        BuilderDraftResponse
    >({ reference: null });
    const saveRequest = useHttp<SaveForm, BuilderDraftResponse>({
        payload: '',
        mask: null,
    });
    const publishRequest = useHttp<Record<string, never>, PublishedResponse>(
        {},
    );

    useEffect(() => {
        const onBeforeUnload = (event: BeforeUnloadEvent): void => {
            if (!dirty) {
                return;
            }

            event.preventDefault();
            event.returnValue = '';
        };

        window.addEventListener('beforeunload', onBeforeUnload);

        return () => window.removeEventListener('beforeunload', onBeforeUnload);
    }, [dirty]);

    const applyDraftResponse = useCallback(
        (responseDraft: ShadingBuilderPayload['draft']): void => {
            setAssets({
                width: responseDraft.width,
                height: responseDraft.height,
                originalArtworkUrl: responseDraft.originalArtworkUrl,
                previewArtworkUrl: responseDraft.previewArtworkUrl,
                thumbnailUrl: responseDraft.thumbnailUrl,
                maskUrl: responseDraft.maskUrl,
                referenceImageUrl: responseDraft.referenceImageUrl,
            });
            store
                .getState()
                .reset(draftSnapshot(responseDraft), responseDraft.revision);
        },
        [store],
    );

    const onArtworkSelected = async (file: File | undefined): Promise<void> => {
        if (!file) {
            return;
        }

        if (assets.originalArtworkUrl) {
            const confirmed = window.confirm(
                'Replacing the artwork clears every coordinate-based region. Continue?',
            );

            if (!confirmed) {
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }

                return;
            }
        }

        setError(null);
        setMessage(null);
        uploadRequest.transform(() => ({ artwork: file }));

        try {
            const response = await uploadRequest.post(
                uploadArtwork.url({ game: game.routePath }),
            );
            applyDraftResponse(response.draft);
            setMessage(
                response.replaced
                    ? 'Artwork replaced and old regions cleared.'
                    : 'Artwork uploaded. Add your first region.',
            );
        } catch {
            setError('Artwork upload failed. Check the file and try again.');
        } finally {
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const onReferenceSelected = async (
        file: File | undefined,
    ): Promise<void> => {
        if (!file) {
            return;
        }

        setError(null);
        setMessage(null);
        uploadReferenceRequest.transform(() => ({ reference: file }));

        try {
            const response = await uploadReferenceRequest.post(
                uploadReference.url({ game: game.routePath }),
            );
            applyDraftResponse(response.draft);
            setMessage(
                response.replaced
                    ? 'Reference image replaced.'
                    : 'Reference image uploaded for the Goal picture panel.',
            );
        } catch {
            setError(
                'Reference upload failed. Check the PNG file and try again.',
            );
        } finally {
            if (referenceFileInputRef.current) {
                referenceFileInputRef.current.value = '';
            }
        }
    };

    const buildSaveForm = useCallback(async (): Promise<SaveForm> => {
        if (!assets.width || !assets.height) {
            throw new Error('Upload artwork before saving.');
        }

        if (regions.length === 0) {
            throw new Error('Add at least one region before saving.');
        }

        setIsGeneratingMask(true);

        try {
            const generated = await generateMaskWithFallback(
                assets.width,
                assets.height,
                regions.map((region) => ({
                    key: region.key,
                    maskColor: region.maskColor,
                    commands: region.commands,
                })),
            );

            if (generated.overlaps.length > 0) {
                throw new Error(
                    'Regions overlap. Remove every highlighted collision before saving.',
                );
            }

            const empty = regions.find(
                (region) =>
                    (generated.regionPixelCounts[region.key] ?? 0) === 0,
            );

            if (empty) {
                throw new Error(`"${empty.name}" does not contain any pixels.`);
            }

            const maskBlob = await rgbaToPngBlob(
                generated.rgba,
                assets.width,
                assets.height,
            );

            return {
                payload: JSON.stringify({
                    revision,
                    editor_state: {
                        regions: regions.map((region) => ({
                            key: region.key,
                            commands: region.commands,
                        })),
                    },
                    settings,
                    rewards,
                    regions: regions.map((region) => ({
                        ...regionPayload(region),
                        pixel_count:
                            generated.regionPixelCounts[region.key] ?? 0,
                    })),
                    width: assets.width,
                    height: assets.height,
                }),
                mask: new File([maskBlob], `mask-v${draft.version}.png`, {
                    type: 'image/png',
                }),
            };
        } finally {
            setIsGeneratingMask(false);
        }
    }, [
        assets.height,
        assets.width,
        draft.version,
        regions,
        revision,
        rewards,
        settings,
    ]);

    const save = useCallback(async (): Promise<BuilderDraftResponse> => {
        setError(null);
        setMessage(null);
        setHasRevisionConflict(false);
        const payload = await buildSaveForm();
        saveRequest.transform(() => payload);

        const response = await saveRequest.post(
            saveDraft.url({ game: game.routePath }),
            {
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    const message = Array.isArray(first) ? first[0] : first;

                    if (typeof message === 'string' && message.length > 0) {
                        setError(message);
                    }
                },
                onHttpException: (httpResponse) => {
                    if (httpResponse.status === 409) {
                        setHasRevisionConflict(true);
                        setError(
                            'Draft changed elsewhere. Reload and try again.',
                        );

                        return;
                    }

                    const body = httpResponse.data;

                    if (
                        typeof body === 'string' &&
                        body.trimStart().startsWith('<')
                    ) {
                        setError(
                            `Save failed (HTTP ${httpResponse.status}). The server returned a page instead of JSON.`,
                        );

                        return;
                    }

                    try {
                        const parsed =
                            typeof body === 'string'
                                ? (JSON.parse(body) as {
                                      message?: string;
                                  })
                                : (body as { message?: string } | null);

                        if (parsed?.message) {
                            setError(parsed.message);
                        }
                    } catch {
                        setError(`Save failed (HTTP ${httpResponse.status}).`);
                    }
                },
            },
        );
        applyDraftResponse(response.draft);
        setMessage('Draft saved.');

        return response;
    }, [applyDraftResponse, buildSaveForm, game.routePath, saveRequest]);

    const onSave = async (): Promise<void> => {
        try {
            await save();
        } catch (exception) {
            setError((current) => {
                if (current) {
                    return current;
                }

                if (
                    exception instanceof Error &&
                    exception.message.includes('Unexpected token')
                ) {
                    return 'Save failed because the server returned HTML instead of JSON. Try again after refreshing.';
                }

                return exception instanceof Error
                    ? exception.message
                    : 'Unable to save the draft.';
            });
        }
    };

    const onPreview = async (): Promise<void> => {
        if (
            !assets.previewArtworkUrl ||
            !assets.width ||
            !assets.height ||
            regions.length === 0
        ) {
            setError('Upload artwork and add a region before previewing.');

            return;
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

        let previewReady = false;
        let previewPayload: ShadingPreviewDataMessage | null = null;
        const sendPreview = (): void => {
            if (!previewReady || !previewPayload || previewWindow.closed) {
                return;
            }

            previewWindow.postMessage(previewPayload, window.location.origin);
            window.removeEventListener('message', receivePreviewReady);
            window.clearTimeout(channelTimeout);
        };
        const receivePreviewReady = (event: MessageEvent<unknown>): void => {
            if (
                event.origin !== window.location.origin ||
                event.source !== previewWindow ||
                !isShadingPreviewReadyMessage(event.data, channel)
            ) {
                return;
            }

            previewReady = true;
            sendPreview();
        };
        const channelTimeout = window.setTimeout(() => {
            window.removeEventListener('message', receivePreviewReady);
        }, 120_000);

        window.addEventListener('message', receivePreviewReady);
        setPreviewLoading(true);
        setError(null);

        try {
            const generated = await generateMaskWithFallback(
                assets.width,
                assets.height,
                regions.map((region) => ({
                    key: region.key,
                    maskColor: region.maskColor,
                    commands: region.commands,
                })),
            );

            if (generated.overlaps.length > 0) {
                throw new Error(
                    'Resolve overlapping regions before opening the preview.',
                );
            }

            const inspection = inspectExactMask(
                generated.rgba,
                assets.width,
                assets.height,
                regions,
            );
            const empty = regions.find(
                (region) => inspection[region.key]?.pixelCount === 0,
            );

            if (empty) {
                throw new Error(`"${empty.name}" has no shaded area.`);
            }

            const blob = await rgbaToPngBlob(
                generated.rgba,
                assets.width,
                assets.height,
            );

            previewPayload = {
                type: SHADING_PREVIEW_DATA,
                channel,
                mask: blob,
                definition: {
                    version: draft.version,
                    width: assets.width,
                    height: assets.height,
                    artworkUrl: assets.previewArtworkUrl,
                    regions: regions.map((region) => ({
                        key: region.key,
                        name: region.name,
                        maskColor: region.maskColor,
                        targetColor: region.targetColor,
                        required: region.required,
                        requiredCoverage: region.requiredCoverage,
                        colorTolerance: region.colorTolerance,
                        hint: region.hint,
                        points: region.points,
                        sortOrder: region.sortOrder,
                        pixelCount: inspection[region.key].pixelCount,
                        bounds: inspection[region.key].bounds,
                    })),
                    settings,
                    rewards,
                },
            };
            sendPreview();
            previewWindow.focus();
        } catch (exception) {
            window.removeEventListener('message', receivePreviewReady);
            window.clearTimeout(channelTimeout);
            previewWindow.close();
            setError(
                exception instanceof Error
                    ? exception.message
                    : 'Unable to prepare the preview.',
            );
        } finally {
            setPreviewLoading(false);
        }
    };

    const onPublish = async (): Promise<void> => {
        if (
            !window.confirm(
                'Publish this version? Existing attempts stay on their original version.',
            )
        ) {
            return;
        }

        setError(null);
        setMessage(null);

        try {
            if (dirty || !assets.maskUrl) {
                await save();
            }

            const response = await publishRequest.post(
                publishVersion.url({ game: game.routePath }),
                {
                    onError: (errors) => {
                        const first = Object.values(errors)[0];
                        const message = Array.isArray(first) ? first[0] : first;

                        if (typeof message === 'string' && message.length > 0) {
                            setError(message);
                        }
                    },
                    onHttpException: (httpResponse) => {
                        const body = httpResponse.data;

                        if (
                            typeof body === 'string' &&
                            body.trimStart().startsWith('<')
                        ) {
                            setError(
                                `Publish failed (HTTP ${httpResponse.status}). The server returned a page instead of JSON.`,
                            );

                            return;
                        }

                        try {
                            const parsed =
                                typeof body === 'string'
                                    ? (JSON.parse(body) as {
                                          message?: string;
                                      })
                                    : (body as { message?: string } | null);

                            if (parsed?.message) {
                                setError(parsed.message);
                            }
                        } catch {
                            setError(
                                `Publish failed (HTTP ${httpResponse.status}).`,
                            );
                        }
                    },
                },
            );
            setPublished(response.published);
            applyDraftResponse(response.draft);
            setMessage(
                `Version ${response.published.version} published at difficulty level ${response.published.difficultyLevel}.`,
            );
        } catch (exception) {
            setError((current) => {
                if (current) {
                    return current;
                }

                if (
                    exception instanceof Error &&
                    exception.message.includes('Unexpected token')
                ) {
                    return 'Publish failed because the server returned HTML instead of JSON. Try again after refreshing.';
                }

                return exception instanceof Error
                    ? exception.message
                    : 'Unable to publish this version.';
            });
        }
    };

    const busy =
        uploadRequest.processing ||
        uploadReferenceRequest.processing ||
        saveRequest.processing ||
        publishRequest.processing ||
        isGeneratingMask;

    return (
        <>
            <Head title={`Shading Builder · ${game.name}`} />

            <div className="flex min-h-dvh flex-col bg-muted/20 text-foreground">
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-4 py-3 shadow-sm lg:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Go back"
                            onClick={() => window.history.back()}
                        >
                            <ArrowLeft />
                        </Button>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <h1 className="truncate text-base font-bold sm:text-lg">
                                    {game.name}
                                </h1>
                                <Badge variant="secondary">
                                    v{draft.version} draft
                                </Badge>
                                {dirty && (
                                    <Badge variant="outline">Unsaved</Badge>
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                No-code shading game builder · revision{' '}
                                {revision}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={
                                !assets.previewArtworkUrl || previewLoading
                            }
                            onClick={() => void onPreview()}
                        >
                            <Eye />
                            {previewLoading ? 'Preparing…' : 'Preview'}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={busy || !dirty}
                            onClick={() => void onSave()}
                        >
                            <Save />
                            {saveRequest.processing || isGeneratingMask
                                ? 'Saving…'
                                : 'Save'}
                        </Button>
                        <Button
                            type="button"
                            disabled={
                                busy ||
                                !assets.previewArtworkUrl ||
                                regions.length === 0 ||
                                overlaps.length > 0
                            }
                            onClick={() => void onPublish()}
                        >
                            <Check />
                            {publishRequest.processing
                                ? 'Publishing…'
                                : 'Publish'}
                        </Button>
                    </div>
                </header>

                <nav
                    aria-label="Builder sections"
                    className="flex gap-1 overflow-x-auto border-b border-border bg-background px-4 py-2 lg:px-6"
                >
                    {MODES.map(({ value, label, icon: Icon }) => (
                        <Button
                            key={value}
                            type="button"
                            variant={mode === value ? 'secondary' : 'ghost'}
                            onClick={() => store.getState().setMode(value)}
                        >
                            <Icon />
                            {label}
                        </Button>
                    ))}
                </nav>

                {(error || message || overlaps.length > 0 || published) && (
                    <div className="space-y-2 px-4 pt-3 lg:px-6">
                        {error && (
                            <Alert variant="destructive">
                                <CircleOff />
                                <AlertTitle>Action needed</AlertTitle>
                                <AlertDescription>
                                    <p>{error}</p>
                                    {hasRevisionConflict && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            className="mt-3"
                                            onClick={() =>
                                                window.location.reload()
                                            }
                                        >
                                            Reload latest draft
                                        </Button>
                                    )}
                                </AlertDescription>
                            </Alert>
                        )}
                        {overlaps.length > 0 && (
                            <Alert variant="destructive">
                                <CircleOff />
                                <AlertTitle>
                                    {overlaps.length} overlapping region pair
                                    {overlaps.length === 1 ? '' : 's'}
                                </AlertTitle>
                                <AlertDescription>
                                    {overlaps
                                        .map(
                                            (overlap) =>
                                                `${overlap.regionA} / ${overlap.regionB} (${overlap.pixelCount} px)`,
                                        )
                                        .join(', ')}
                                </AlertDescription>
                            </Alert>
                        )}
                        {message && (
                            <Alert>
                                <Check />
                                <AlertTitle>Ready</AlertTitle>
                                <AlertDescription>{message}</AlertDescription>
                            </Alert>
                        )}
                    </div>
                )}

                <main className="grid min-h-0 flex-1 grid-cols-1 gap-3 p-3 lg:grid-cols-[17rem_minmax(0,1fr)_20rem]">
                    <aside className="min-h-0 overflow-y-auto rounded-xl border border-border bg-background p-3">
                        <RegionSidebar
                            store={store}
                            mode={mode}
                            tool={tool}
                            selectedRegion={selectedRegion}
                            regions={regions}
                            historyCount={historyCount}
                            futureCount={futureCount}
                        />
                    </aside>

                    <section className="min-h-[28rem] min-w-0">
                        {assets.previewArtworkUrl &&
                        assets.width &&
                        assets.height ? (
                            <ClientBuilderCanvas
                                store={store}
                                artworkUrl={assets.previewArtworkUrl}
                                width={assets.width}
                                height={assets.height}
                            />
                        ) : (
                            <ArtworkDropZone
                                inputRef={fileInputRef}
                                uploading={uploadRequest.processing}
                                progress={
                                    uploadRequest.progress?.percentage ?? 0
                                }
                                onFile={(file) => void onArtworkSelected(file)}
                            />
                        )}
                    </section>

                    <aside className="min-h-0 overflow-y-auto rounded-xl border border-border bg-background p-4">
                        {mode === 'voice' ? (
                            <ShadingVoicePanel
                                gameRoutePath={game.routePath}
                                initialVoice={game.voice}
                            />
                        ) : (
                            <ModePanel
                                mode={mode}
                                store={store}
                                selectedRegion={selectedRegion}
                                artwork={assets}
                                fileInputRef={fileInputRef}
                                referenceFileInputRef={referenceFileInputRef}
                                uploading={uploadRequest.processing}
                                uploadingReference={
                                    uploadReferenceRequest.processing
                                }
                                onFile={(file) => void onArtworkSelected(file)}
                                onReferenceFile={(file) =>
                                    void onReferenceSelected(file)
                                }
                            />
                        )}
                    </aside>
                </main>
            </div>
        </>
    );
}

type RegionSidebarProps = {
    store: ReturnType<typeof createShadingBuilderStore>;
    mode: BuilderMode;
    tool: BuilderTool;
    selectedRegion: EditorRegion | undefined;
    regions: EditorRegion[];
    historyCount: number;
    futureCount: number;
};

function RegionSidebar({
    store,
    mode,
    tool,
    selectedRegion,
    regions,
    historyCount,
    futureCount,
}: RegionSidebarProps) {
    if (mode === 'artwork') {
        return (
            <div>
                <h2 className="font-semibold">Artwork</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    Upload a clean image with strong outlines. The gameplay copy
                    is capped at 2048px.
                </p>
            </div>
        );
    }

    if (mode === 'voice') {
        return (
            <div>
                <h2 className="font-semibold">Voice</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    Game-level MP3 prompts in English and Amharic. They ship in
                    the game API payload for every player.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
                <div>
                    <h2 className="font-semibold">Regions</h2>
                    <p className="text-xs text-muted-foreground">
                        {regions.length} defined
                    </p>
                </div>
                <Button
                    type="button"
                    size="sm"
                    onClick={() => store.getState().addRegion()}
                >
                    <Plus />
                    Add
                </Button>
            </div>

            <div className="grid grid-cols-2 gap-2">
                {TOOLS.map(({ value, label, icon: Icon }) => (
                    <Button
                        key={value}
                        type="button"
                        size="sm"
                        variant={tool === value ? 'secondary' : 'outline'}
                        onClick={() => store.getState().setTool(value)}
                        disabled={
                            !selectedRegion &&
                            value !== 'pan' &&
                            value !== 'select'
                        }
                    >
                        <Icon />
                        {label}
                    </Button>
                ))}
            </div>

            <div className="flex gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={historyCount === 0}
                    onClick={() => store.getState().undo()}
                >
                    <Undo2 />
                    Undo
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={futureCount === 0}
                    onClick={() => store.getState().redo()}
                >
                    <Redo2 />
                    Redo
                </Button>
            </div>

            <Separator />

            <div className="space-y-2">
                {regions.map((region, index) => (
                    <div
                        key={region.key}
                        className={`flex items-center gap-1 rounded-lg border p-1 transition-colors ${
                            region.key === selectedRegion?.key
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:bg-muted/50'
                        }`}
                    >
                        <button
                            type="button"
                            onClick={() =>
                                store.getState().selectRegion(region.key)
                            }
                            className="flex min-w-0 flex-1 items-center gap-3 p-2 text-left"
                        >
                            <span
                                className="size-6 rounded-md border border-black/10"
                                style={{ backgroundColor: region.maskColor }}
                            />
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium">
                                    {region.name}
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                    {region.commands.length} shape
                                    {region.commands.length === 1 ? '' : 's'}
                                </span>
                            </span>
                            {region.required && (
                                <Badge variant="secondary">Required</Badge>
                            )}
                        </button>
                        <div className="flex flex-col">
                            <button
                                type="button"
                                aria-label={`Move ${region.name} up`}
                                disabled={index === 0}
                                className="rounded p-1 text-muted-foreground hover:bg-muted disabled:opacity-25"
                                onClick={() =>
                                    store.getState().moveRegion(region.key, -1)
                                }
                            >
                                <ArrowUp className="size-3.5" />
                            </button>
                            <button
                                type="button"
                                aria-label={`Move ${region.name} down`}
                                disabled={index === regions.length - 1}
                                className="rounded p-1 text-muted-foreground hover:bg-muted disabled:opacity-25"
                                onClick={() =>
                                    store.getState().moveRegion(region.key, 1)
                                }
                            >
                                <ArrowDown className="size-3.5" />
                            </button>
                        </div>
                    </div>
                ))}
                {regions.length === 0 && (
                    <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                        Add a region, then draw its area.
                    </p>
                )}
            </div>
        </div>
    );
}

type ArtworkDropZoneProps = {
    inputRef: RefObject<HTMLInputElement | null>;
    uploading: boolean;
    progress: number;
    onFile: (file: File | undefined) => void;
};

function ArtworkDropZone({
    inputRef,
    uploading,
    progress,
    onFile,
}: ArtworkDropZoneProps) {
    return (
        <label
            className="flex h-full min-h-[28rem] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background p-8 text-center transition-colors hover:border-primary hover:bg-primary/5"
            onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'copy';
            }}
            onDrop={(event) => {
                event.preventDefault();
                onFile(event.dataTransfer.files?.[0]);
            }}
        >
            <input
                ref={inputRef}
                type="file"
                accept="image/png"
                className="sr-only"
                disabled={uploading}
                onChange={(event) => onFile(event.target.files?.[0])}
            />
            <div className="rounded-2xl bg-violet-100 p-4 text-violet-600 dark:bg-violet-950 dark:text-violet-300">
                <Upload className="size-10" />
            </div>
            <h2 className="mt-5 text-xl font-bold">
                {uploading ? 'Uploading artwork…' : 'Upload PNG artwork'}
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
                500–4096px on each side. The original stays unchanged and a
                tablet-friendly gameplay copy is generated.
            </p>
            {uploading && (
                <div className="mt-5 w-full max-w-xs">
                    <progress
                        className="h-2 w-full"
                        value={progress}
                        max={100}
                    />
                    <p className="mt-1 text-xs">{progress}%</p>
                </div>
            )}
        </label>
    );
}

type ModePanelProps = {
    mode: BuilderMode;
    store: ReturnType<typeof createShadingBuilderStore>;
    selectedRegion: EditorRegion | undefined;
    artwork: {
        width: number | null;
        height: number | null;
        previewArtworkUrl: string | null;
        referenceImageUrl: string | null;
    };
    fileInputRef: RefObject<HTMLInputElement | null>;
    referenceFileInputRef: RefObject<HTMLInputElement | null>;
    uploading: boolean;
    uploadingReference: boolean;
    onFile: (file: File | undefined) => void;
    onReferenceFile: (file: File | undefined) => void;
};

function ModePanel({
    mode,
    store,
    selectedRegion,
    artwork,
    fileInputRef,
    referenceFileInputRef,
    uploading,
    uploadingReference,
    onFile,
    onReferenceFile,
}: ModePanelProps) {
    const settings = useStore(store, (state) => state.settings);
    const rewards = useStore(store, (state) => state.rewards);
    const regions = useStore(store, (state) => state.regions);
    const overlaps = useStore(store, (state) => state.overlaps);

    if (mode === 'artwork') {
        return (
            <div className="space-y-4">
                <div>
                    <h2 className="font-semibold">Artwork</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {artwork.width && artwork.height
                            ? `${artwork.width} × ${artwork.height}px gameplay canvas`
                            : 'No artwork uploaded'}
                    </p>
                </div>
                {artwork.previewArtworkUrl && (
                    <img
                        src={artwork.previewArtworkUrl}
                        alt="Current game artwork"
                        className="aspect-square w-full rounded-lg border border-border object-contain"
                    />
                )}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png"
                    className="sr-only"
                    disabled={uploading || uploadingReference}
                    onChange={(event) => onFile(event.target.files?.[0])}
                />
                <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    disabled={uploading || uploadingReference}
                    onClick={() => fileInputRef.current?.click()}
                >
                    <Upload />
                    Replace artwork
                </Button>
                <p className="text-xs text-amber-700 dark:text-amber-300">
                    Replacing artwork clears all coordinate-dependent regions.
                </p>

                <Separator />

                <div>
                    <h2 className="font-semibold">Reference image</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Shown as the Goal picture beside the canvas. Optional —
                        kids fall back to artwork when empty.
                    </p>
                </div>
                {artwork.referenceImageUrl ? (
                    <img
                        src={artwork.referenceImageUrl}
                        alt="Current reference image"
                        className="aspect-square w-full rounded-lg border border-border object-contain"
                    />
                ) : (
                    <p className="rounded-lg border border-dashed p-3 text-center text-sm text-muted-foreground">
                        No reference image uploaded
                    </p>
                )}
                <input
                    ref={referenceFileInputRef}
                    type="file"
                    accept="image/png"
                    className="sr-only"
                    disabled={uploading || uploadingReference}
                    onChange={(event) =>
                        onReferenceFile(event.target.files?.[0])
                    }
                />
                <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    disabled={uploading || uploadingReference}
                    onClick={() => referenceFileInputRef.current?.click()}
                >
                    <Upload />
                    {uploadingReference
                        ? 'Uploading reference…'
                        : artwork.referenceImageUrl
                          ? 'Replace reference image'
                          : 'Upload reference image'}
                </Button>
            </div>
        );
    }

    if (mode === 'regions' || mode === 'rules') {
        if (!selectedRegion) {
            return (
                <p className="text-sm text-muted-foreground">
                    Select or add a region to edit its rules.
                </p>
            );
        }

        const targetColorOptions = paletteSelectOptions(
            settings.palette,
            selectedRegion.targetColor,
        );
        const targetColorValue =
            targetColorOptions.find(
                (color) =>
                    color.toLowerCase() ===
                    selectedRegion.targetColor.toLowerCase(),
            ) ?? selectedRegion.targetColor;

        return (
            <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="font-semibold">Region rules</h2>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${selectedRegion.name}`}
                        onClick={() => {
                            if (
                                window.confirm(
                                    `Delete "${selectedRegion.name}"?`,
                                )
                            ) {
                                store
                                    .getState()
                                    .removeRegion(selectedRegion.key);
                            }
                        }}
                    >
                        <Trash2 />
                    </Button>
                </div>
                <Field label="Name">
                    <Input
                        value={selectedRegion.name}
                        onChange={(event) =>
                            store.getState().updateRegion(selectedRegion.key, {
                                name: event.target.value,
                            })
                        }
                    />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                    <Field label="Target color">
                        <Select
                            value={targetColorValue}
                            onValueChange={(targetColor) =>
                                store
                                    .getState()
                                    .updateRegion(selectedRegion.key, {
                                        targetColor,
                                    })
                            }
                        >
                            <SelectTrigger
                                className="w-full"
                                aria-label="Target color"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {targetColorOptions.map((color) => (
                                    <SelectItem key={color} value={color}>
                                        <span
                                            aria-hidden
                                            className="size-4 shrink-0 rounded-sm border border-border"
                                            style={{ backgroundColor: color }}
                                        />
                                        <span className="font-mono text-xs uppercase">
                                            {color}
                                        </span>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                    <Field label="Mask color">
                        <Input
                            type="color"
                            value={selectedRegion.maskColor}
                            onChange={(event) =>
                                store
                                    .getState()
                                    .updateRegion(selectedRegion.key, {
                                        maskColor: event.target.value,
                                    })
                            }
                        />
                    </Field>
                </div>
                <div className="flex items-center gap-2">
                    <Checkbox
                        id="region-required"
                        checked={selectedRegion.required}
                        onCheckedChange={(checked) =>
                            store.getState().updateRegion(selectedRegion.key, {
                                required: checked === true,
                            })
                        }
                    />
                    <Label htmlFor="region-required">Required to pass</Label>
                </div>
                <Field
                    label={`Required coverage ${Math.round(selectedRegion.requiredCoverage * 100)}%`}
                >
                    <Input
                        type="range"
                        min={10}
                        max={100}
                        step={1}
                        value={Math.round(
                            selectedRegion.requiredCoverage * 100,
                        )}
                        onChange={(event) =>
                            store.getState().updateRegion(selectedRegion.key, {
                                requiredCoverage:
                                    Number(event.target.value) / 100,
                            })
                        }
                    />
                </Field>
                <Field
                    label={`Color tolerance ${selectedRegion.colorTolerance}`}
                >
                    <Input
                        type="range"
                        min={0}
                        max={255}
                        value={selectedRegion.colorTolerance}
                        onChange={(event) =>
                            store.getState().updateRegion(selectedRegion.key, {
                                colorTolerance: Number(event.target.value),
                            })
                        }
                    />
                </Field>
                <Field label="Hint">
                    <textarea
                        value={selectedRegion.hint ?? ''}
                        onChange={(event) =>
                            store.getState().updateRegion(selectedRegion.key, {
                                hint: event.target.value || null,
                            })
                        }
                        rows={3}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />
                </Field>
                <Field label="Points">
                    <Input
                        type="number"
                        min={1}
                        max={1000}
                        value={selectedRegion.points}
                        onChange={(event) =>
                            store.getState().updateRegion(selectedRegion.key, {
                                points: Number(event.target.value),
                            })
                        }
                    />
                </Field>
                <Separator />
                <h3 className="text-sm font-semibold">Player tools</h3>
                <BooleanSetting
                    id="allow-undo"
                    label="Allow undo"
                    checked={settings.allowUndo}
                    onChange={(allowUndo) =>
                        store.getState().updateSettings({ allowUndo })
                    }
                />
                <BooleanSetting
                    id="allow-eraser"
                    label="Allow eraser"
                    checked={settings.allowEraser}
                    onChange={(allowEraser) =>
                        store.getState().updateSettings({ allowEraser })
                    }
                />
                <BooleanSetting
                    id="allow-hints"
                    label="Allow hints"
                    checked={settings.allowHints}
                    onChange={(allowHints) =>
                        store.getState().updateSettings({ allowHints })
                    }
                />
                <Separator />
                <div>
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold">
                            Player palette
                        </h3>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={
                                settings.palette.length >=
                                MAX_PLAYER_PALETTE_COLORS
                            }
                            onClick={() =>
                                store.getState().updateSettings({
                                    palette: [...settings.palette, '#facc15'],
                                })
                            }
                        >
                            <Plus />
                            Color
                        </Button>
                    </div>
                    <div className="mt-3 grid grid-cols-4 gap-2">
                        {settings.palette.map((color, index) => (
                            <div
                                key={`${index}-${color}`}
                                className="group relative"
                            >
                                <Input
                                    type="color"
                                    value={color}
                                    aria-label={`Palette color ${index + 1}`}
                                    onChange={(event) => {
                                        const palette = [...settings.palette];
                                        palette[index] = event.target.value;
                                        store
                                            .getState()
                                            .updateSettings({ palette });
                                    }}
                                />
                                {settings.palette.length > 1 && (
                                    <button
                                        type="button"
                                        aria-label={`Remove palette color ${index + 1}`}
                                        className="absolute -top-1 -right-1 hidden size-5 place-items-center rounded-full bg-destructive text-white group-focus-within:grid group-hover:grid"
                                        onClick={() =>
                                            store.getState().updateSettings({
                                                palette:
                                                    settings.palette.filter(
                                                        (_, itemIndex) =>
                                                            itemIndex !== index,
                                                    ),
                                            })
                                        }
                                    >
                                        ×
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-5">
            <div>
                <h2 className="font-semibold">Completion rewards</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    These thresholds control the celebration stars. Skill awards
                    remain configured in Filament.
                </p>
            </div>
            {rewards.starThresholds.map((threshold, index) => (
                <Field key={index} label={`${index + 1} star threshold`}>
                    <Input
                        type="number"
                        min={0}
                        max={100}
                        value={threshold}
                        onChange={(event) => {
                            const next = [...rewards.starThresholds] as [
                                number,
                                number,
                                number,
                            ];
                            next[index] = Number(event.target.value);
                            store
                                .getState()
                                .updateRewards({ starThresholds: next });
                        }}
                    />
                </Field>
            ))}
            <Alert>
                <Sparkles />
                <AlertTitle>Completion</AlertTitle>
                <AlertDescription>
                    Every required region must pass its frontend coverage and
                    color check. The backend only records whether the submitted
                    game result passed.
                </AlertDescription>
            </Alert>
            <Separator />
            <div>
                <h3 className="text-sm font-semibold">Publish checklist</h3>
                <ul className="mt-3 space-y-2 text-sm">
                    <ChecklistItem
                        passed={Boolean(artwork.previewArtworkUrl)}
                        label="Artwork uploaded"
                    />
                    <ChecklistItem
                        passed={
                            regions.length > 0 &&
                            regions.every(
                                (region) => region.commands.length > 0,
                            )
                        }
                        label="Every region has an area"
                    />
                    <ChecklistItem
                        passed={overlaps.length === 0}
                        label="No overlapping regions"
                    />
                    <ChecklistItem
                        passed={
                            rewards.starThresholds[0] <=
                                rewards.starThresholds[1] &&
                            rewards.starThresholds[1] <=
                                rewards.starThresholds[2]
                        }
                        label="Star thresholds are ordered"
                    />
                </ul>
            </div>
        </div>
    );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <label className="block space-y-1.5">
            <span className="text-sm font-medium">{label}</span>
            {children}
        </label>
    );
}

function BooleanSetting({
    id,
    label,
    checked,
    onChange,
}: {
    id: string;
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
        <div className="flex items-center gap-2">
            <Checkbox
                id={id}
                checked={checked}
                onCheckedChange={(value) => onChange(value === true)}
            />
            <Label htmlFor={id}>{label}</Label>
        </div>
    );
}

function ChecklistItem({ passed, label }: { passed: boolean; label: string }) {
    return (
        <li className="flex items-center gap-2">
            <span
                className={`grid size-5 place-items-center rounded-full text-xs font-bold ${
                    passed
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200'
                        : 'bg-muted text-muted-foreground'
                }`}
                aria-hidden="true"
            >
                {passed ? '✓' : '–'}
            </span>
            <span>{label}</span>
        </li>
    );
}
