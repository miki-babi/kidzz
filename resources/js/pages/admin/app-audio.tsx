import { Head, setLayoutProps, useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import {
    edit as appAudioEdit,
    update as updateAppAudio,
} from '@/actions/App/Http/Controllers/Admin/AppAudioController';
import { Field } from '@/components/admin/field';
import { FileUploadField } from '@/components/admin/file-upload-field';
import { errorAt } from '@/components/admin/game-form/shared';
import type { Keyed } from '@/components/admin/game-form/shared';
import {
    Repeater,
    stripRepeaterKeys,
    withRepeaterKeys,
} from '@/components/admin/repeater';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Clip = {
    key: string;
    en: string | null;
    am: string | null;
};

type AudioFormData = {
    background_music: string | null;
    encouragement_correct: Keyed<Clip>[];
    encouragement_wrong: Keyed<Clip>[];
};

type Props = {
    audio: {
        background_music: string | null;
        encouragement_correct: Clip[];
        encouragement_wrong: Clip[];
    };
};

function blankClip(): Omit<Keyed<Clip>, '_key'> {
    return { key: '', en: null, am: null };
}

function ClipRepeater({
    value,
    onChange,
    errorPrefix,
    errors,
}: {
    value: Keyed<Clip>[];
    onChange: (clips: Keyed<Clip>[]) => void;
    errorPrefix: string;
    errors: Record<string, string>;
}) {
    return (
        <Repeater
            items={value}
            onChange={onChange}
            createItem={blankClip}
            addLabel="Add clip"
            itemLabel={(clip) => (clip.key.trim() !== '' ? clip.key : 'Clip')}
            renderItem={(clip, index, update) => {
                const prefix = `${errorPrefix}.${index}`;

                return (
                    <div className="space-y-4">
                        <Field
                            label="Key"
                            error={errorAt(errors, `${prefix}.key`)}
                            helperText="Stable id used by the mobile app, e.g. gobez or try_again."
                        >
                            <Input
                                value={clip.key}
                                maxLength={64}
                                onChange={(event) =>
                                    update({ key: event.target.value })
                                }
                            />
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                                label="English"
                                error={errorAt(errors, `${prefix}.en`)}
                            >
                                <FileUploadField
                                    type="encouragement"
                                    value={clip.en}
                                    onChange={(path) => update({ en: path })}
                                />
                            </Field>
                            <Field
                                label="Amharic"
                                error={errorAt(errors, `${prefix}.am`)}
                            >
                                <FileUploadField
                                    type="encouragement"
                                    value={clip.am}
                                    onChange={(path) => update({ am: path })}
                                />
                            </Field>
                        </div>
                    </div>
                );
            }}
        />
    );
}

export default function AppAudio({ audio }: Props) {
    setLayoutProps({
        breadcrumbs: [{ title: 'App Audio', href: appAudioEdit.url() }],
    });

    const { data, setData, put, processing, errors, transform } =
        useForm<AudioFormData>({
            background_music: audio.background_music,
            encouragement_correct: withRepeaterKeys(
                audio.encouragement_correct,
            ) as Keyed<Clip>[],
            encouragement_wrong: withRepeaterKeys(
                audio.encouragement_wrong,
            ) as Keyed<Clip>[],
        });

    transform((formData) => stripRepeaterKeys({ ...formData }));

    function submit(event?: React.FormEvent) {
        event?.preventDefault();
        put(updateAppAudio.url(), { preserveScroll: true });
    }

    // mod+s save shortcut — parity with the Filament page.
    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if ((event.metaKey || event.ctrlKey) && event.key === 's') {
                event.preventDefault();
                submit();
            }
        }

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    });

    return (
        <>
            <Head title="App Audio" />

            <div className="mx-auto max-w-3xl">
                <h1 className="mb-1 text-xl font-bold">App Audio</h1>
                <p className="mb-6 text-sm text-muted-foreground">
                    MP3 only — the mobile audio engine cannot decode other
                    formats.
                </p>

                <form onSubmit={submit} className="space-y-8">
                    <section className="space-y-3">
                        <h2 className="text-base font-semibold">
                            Background music
                        </h2>
                        <Field
                            label="Background music"
                            error={errorAt(errors, 'background_music')}
                            helperText="Optional loop played during games."
                        >
                            <FileUploadField
                                type="bgm"
                                value={data.background_music}
                                onChange={(path) =>
                                    setData('background_music', path)
                                }
                            />
                        </Field>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-base font-semibold">
                            Encouragement — correct
                        </h2>
                        <ClipRepeater
                            value={data.encouragement_correct}
                            onChange={(clips) =>
                                setData('encouragement_correct', clips)
                            }
                            errorPrefix="encouragement_correct"
                            errors={errors as Record<string, string>}
                        />
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-base font-semibold">
                            Encouragement — wrong
                        </h2>
                        <ClipRepeater
                            value={data.encouragement_wrong}
                            onChange={(clips) =>
                                setData('encouragement_wrong', clips)
                            }
                            errorPrefix="encouragement_wrong"
                            errors={errors as Record<string, string>}
                        />
                    </section>

                    <div className="sticky bottom-0 flex items-center gap-2 border-t border-input bg-background/95 py-3 backdrop-blur">
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Saving…' : 'Save'}
                        </Button>
                        <span className="text-xs text-muted-foreground">
                            Ctrl/⌘+S
                        </span>
                    </div>
                </form>
            </div>
        </>
    );
}
