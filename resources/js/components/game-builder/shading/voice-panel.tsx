import { useHttp } from '@inertiajs/react';
import { Trash2, Upload, Volume2 } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { store as uploadVoice } from '@/actions/App/Http/Controllers/Shading/ShadingVoiceController';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import type { ShadingVoicePayload } from '@/types/shading';

type VoiceSlot = 'instruction' | 'success';
type VoiceLocale = 'en' | 'am';

type VoiceForm = {
    slot: VoiceSlot;
    voice_en: File | null;
    voice_am: File | null;
    clear_en?: boolean;
    clear_am?: boolean;
};

type VoiceResponse = {
    voice: ShadingVoicePayload;
};

type ShadingVoicePanelProps = {
    gameRoutePath: string;
    initialVoice: ShadingVoicePayload;
};

const SLOTS: Array<{
    value: VoiceSlot;
    title: string;
    description: string;
}> = [
    {
        value: 'instruction',
        title: 'Instruction voice',
        description:
            'Played when the game starts — tells the child what to do.',
    },
    {
        value: 'success',
        title: 'Success voice',
        description: 'Played on the celebration screen after completion.',
    },
];

const LOCALES: Array<{ value: VoiceLocale; label: string }> = [
    { value: 'en', label: 'English' },
    { value: 'am', label: 'Amharic' },
];

type LocaleRowProps = {
    label: string;
    clipUrl: string | null;
    processing: boolean;
    onUpload: (file: File | null) => void;
    onClear: () => void;
};

function LocaleVoiceRow({
    label,
    clipUrl,
    processing,
    onUpload,
    onClear,
}: LocaleRowProps) {
    const inputRef = useRef<HTMLInputElement | null>(null);

    return (
        <div className="space-y-1.5">
            <input
                ref={inputRef}
                type="file"
                accept="audio/mpeg,audio/mp3,.mp3"
                className="hidden"
                onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    event.target.value = '';
                    onUpload(file);
                }}
            />
            <div className="flex items-center justify-between gap-2">
                <Label>{label}</Label>
                <div className="flex items-center gap-1">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={processing}
                        onClick={() => inputRef.current?.click()}
                    >
                        <Upload className="size-3.5" />
                        {clipUrl ? 'Replace' : 'Upload'}
                    </Button>
                    {clipUrl && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={processing}
                            className="text-muted-foreground hover:text-destructive"
                            onClick={onClear}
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
                <p className="rounded-md border border-dashed border-border px-3 py-2 text-xs text-muted-foreground">
                    No clip uploaded yet.
                </p>
            )}
        </div>
    );
}

export function ShadingVoicePanel({
    gameRoutePath,
    initialVoice,
}: ShadingVoicePanelProps) {
    const [voice, setVoice] = useState(initialVoice);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const voiceRequest = useHttp<VoiceForm, VoiceResponse>({
        slot: 'instruction',
        voice_en: null,
        voice_am: null,
    });

    const handleUpload = useCallback(
        async (file: File | null, slot: VoiceSlot, locale: VoiceLocale) => {
            if (!file) {
                return;
            }

            setError(null);
            setMessage(null);
            voiceRequest.transform(() => ({
                slot,
                voice_en: locale === 'en' ? file : null,
                voice_am: locale === 'am' ? file : null,
            }));

            try {
                const response = await voiceRequest.post(
                    uploadVoice.url({ game: gameRoutePath }),
                );
                setVoice(response.voice);
                setMessage(
                    `${locale === 'en' ? 'English' : 'Amharic'} ${slot} voice uploaded.`,
                );
            } catch {
                setError(
                    'Unable to upload the voice clip. Use an MP3 file and try again.',
                );
            }
        },
        [gameRoutePath, voiceRequest],
    );

    const handleClear = useCallback(
        async (slot: VoiceSlot, locale: VoiceLocale) => {
            setError(null);
            setMessage(null);
            voiceRequest.transform(() => ({
                slot,
                voice_en: null,
                voice_am: null,
                clear_en: locale === 'en',
                clear_am: locale === 'am',
            }));

            try {
                const response = await voiceRequest.post(
                    uploadVoice.url({ game: gameRoutePath }),
                );
                setVoice(response.voice);
                setMessage(
                    `${locale === 'en' ? 'English' : 'Amharic'} ${slot} voice removed.`,
                );
            } catch {
                setError('Unable to remove the voice clip. Try again.');
            }
        },
        [gameRoutePath, voiceRequest],
    );

    return (
        <div className="space-y-5">
            <div>
                <div className="flex items-center gap-2">
                    <Volume2 className="size-4 text-muted-foreground" />
                    <h2 className="font-semibold">Game voice</h2>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                    MP3 clips ship with the game API payload — uploads apply to
                    the live game instantly, no publish needed.
                </p>
            </div>

            {(message || error) && (
                <Alert variant={error ? 'destructive' : 'default'}>
                    <AlertTitle>{error ? 'Error' : 'Voice updated'}</AlertTitle>
                    <AlertDescription>{error ?? message}</AlertDescription>
                </Alert>
            )}

            {SLOTS.map(({ value: slot, title, description }) => (
                <section
                    key={slot}
                    className="space-y-3 rounded-xl border border-border p-3"
                >
                    <div>
                        <h3 className="text-sm font-semibold">{title}</h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            {description}
                        </p>
                    </div>

                    {LOCALES.map(({ value: locale, label }) => (
                        <LocaleVoiceRow
                            key={locale}
                            label={label}
                            clipUrl={voice[slot]?.[locale] ?? null}
                            processing={voiceRequest.processing}
                            onUpload={(file) =>
                                void handleUpload(file, slot, locale)
                            }
                            onClear={() => void handleClear(slot, locale)}
                        />
                    ))}
                </section>
            ))}

            {voiceRequest.processing && (
                <p className="text-xs text-muted-foreground">
                    Uploading…
                    {voiceRequest.progress
                        ? ` ${Math.round(voiceRequest.progress.percentage ?? 0)}%`
                        : ''}
                </p>
            )}
        </div>
    );
}
