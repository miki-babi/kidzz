import { useHttp } from '@inertiajs/react';
import { FileAudio, Loader2, Trash2, Upload } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { store as storeUpload } from '@/actions/App/Http/Controllers/Admin/AdminUploadController';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { UploadType } from '@/types/admin';

type UploadResponse = {
    path: string;
    url: string;
};

const ACCEPT_BY_TYPE: Record<UploadType, string> = {
    'game-thumbnail': 'image/png,image/jpeg,image/webp',
    'matching-asset': 'image/png,image/jpeg,image/webp,image/svg+xml',
    'emotion-asset':
        'image/png,image/jpeg,image/webp,image/svg+xml,video/mp4,video/webm,video/quicktime',
    'story-illustration': 'image/png,image/jpeg,image/webp',
    'speech-image': 'image/png,image/jpeg,image/webp',
    voice: 'audio/mpeg,audio/mp3,.mp3',
    bgm: 'audio/mpeg,audio/mp3,.mp3',
    encouragement: 'audio/mpeg,audio/mp3,.mp3',
};

const AUDIO_TYPES: UploadType[] = ['voice', 'bgm', 'encouragement'];

function isVideoPath(path: string): boolean {
    return /\.(mp4|webm|mov)$/i.test(path);
}

function isExternalUrl(path: string): boolean {
    return /^https?:\/\//i.test(path);
}

function publicUrl(path: string): string {
    if (isExternalUrl(path)) {
        return path;
    }

    return `/storage/${path.replace(/^\//, '')}`;
}

export function FileUploadField({
    type,
    value,
    onChange,
    label,
    helperText,
    disabled = false,
}: {
    type: UploadType;
    value: string | null;
    onChange: (path: string | null) => void;
    label?: string;
    helperText?: string;
    disabled?: boolean;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [error, setError] = useState<string | null>(null);

    const upload = useHttp<
        { type: UploadType; file: File | null },
        UploadResponse
    >({
        type,
        file: null,
    });

    const isAudio = AUDIO_TYPES.includes(type);

    const handleFile = useCallback(
        async (file: File | null) => {
            if (!file) {
                return;
            }

            setError(null);
            upload.transform(() => ({ type, file }));

            try {
                const response = await upload.post(storeUpload.url());
                onChange(response.path);
            } catch (uploadError) {
                const message =
                    uploadError instanceof Error && uploadError.message
                        ? uploadError.message
                        : isAudio
                          ? 'Upload failed. Only MP3 audio is supported.'
                          : 'Upload failed. Check the file and try again.';
                setError(message);
            } finally {
                if (inputRef.current) {
                    inputRef.current.value = '';
                }
            }
        },
        [isAudio, onChange, type, upload],
    );

    const previewUrl = value ? publicUrl(value) : null;
    const video = value !== null && isVideoPath(value);

    return (
        <div className="space-y-2">
            {label && (
                <span className="text-sm font-medium text-foreground">
                    {label}
                </span>
            )}

            {value ? (
                <div className="flex items-start gap-3 rounded-lg border border-input bg-background p-3">
                    {isAudio ? (
                        <div className="flex min-w-0 flex-1 flex-col gap-2">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <FileAudio className="size-4 shrink-0" />
                                <span className="truncate">
                                    {value.split('/').pop()}
                                </span>
                            </div>
                            {previewUrl && (
                                <audio
                                    controls
                                    preload="none"
                                    src={previewUrl}
                                    className="h-8 w-full"
                                />
                            )}
                        </div>
                    ) : video ? (
                        <video
                            src={previewUrl ?? undefined}
                            className="size-20 rounded-md object-cover"
                            muted
                            playsInline
                        />
                    ) : (
                        <img
                            src={previewUrl ?? undefined}
                            alt=""
                            className="size-20 rounded-md border border-input object-cover"
                        />
                    )}
                    <div className="flex flex-col gap-1">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={disabled || upload.processing}
                            onClick={() => inputRef.current?.click()}
                        >
                            {upload.processing ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <Upload />
                            )}
                            Replace
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={disabled || upload.processing}
                            onClick={() => onChange(null)}
                        >
                            <Trash2 />
                            Remove
                        </Button>
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    disabled={disabled || upload.processing}
                    onClick={() => inputRef.current?.click()}
                    className={cn(
                        'flex w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-input px-4 py-6 text-sm text-muted-foreground transition-colors',
                        'hover:border-ring hover:text-foreground',
                        'disabled:pointer-events-none disabled:opacity-50',
                    )}
                >
                    {upload.processing ? (
                        <>
                            <Loader2 className="size-5 animate-spin" />
                            <span>
                                Uploading
                                {upload.progress
                                    ? ` — ${Math.round(upload.progress.percentage ?? 0)}%`
                                    : '…'}
                            </span>
                        </>
                    ) : (
                        <>
                            <Upload className="size-5" />
                            <span>
                                {isAudio
                                    ? 'Choose an MP3 file'
                                    : 'Choose a file'}
                            </span>
                        </>
                    )}
                </button>
            )}

            {upload.processing && upload.progress && value && (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                        className="h-full bg-primary transition-all"
                        style={{
                            width: `${upload.progress.percentage ?? 0}%`,
                        }}
                    />
                </div>
            )}

            {helperText && !error && (
                <p className="text-xs text-muted-foreground">{helperText}</p>
            )}
            {error && <p className="text-xs text-destructive">{error}</p>}

            <input
                ref={inputRef}
                type="file"
                accept={ACCEPT_BY_TYPE[type]}
                className="hidden"
                onChange={(event) =>
                    handleFile(event.target.files?.[0] ?? null)
                }
            />
        </div>
    );
}
