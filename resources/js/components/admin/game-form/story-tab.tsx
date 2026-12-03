import { Field } from '@/components/admin/field';
import { FileUploadField } from '@/components/admin/file-upload-field';
import { Repeater } from '@/components/admin/repeater';
import { VoiceUploads } from '@/components/admin/voice-uploads';
import type { StoryConfig, StoryPage } from '@/types/admin';
import { errorAt } from './shared';
import type { Keyed } from './shared';

type KeyedPage = Keyed<StoryPage>;

export type StoryConfigState = Omit<StoryConfig, 'pages'> & {
    pages: KeyedPage[];
};

export function blankStoryPage(): Omit<KeyedPage, '_key'> {
    return {
        illustration: null,
        text: { en: '', am: '' },
        voice: { en: null, am: null },
    };
}

function pageLabel(page: KeyedPage): string {
    const en = page.text.en.trim();

    if (en === '') {
        return 'Page';
    }

    return en.length > 48 ? `${en.slice(0, 48)}…` : en;
}

const textareaClass =
    'flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-visible:outline-none';

export function StoryTab({
    config,
    onChange,
    errors,
}: {
    config: StoryConfigState;
    onChange: (config: StoryConfigState) => void;
    errors: Record<string, string>;
}) {
    return (
        <div className="space-y-2">
            <span className="text-sm font-medium">
                Pages
                {errorAt(errors, 'story_config.pages') && (
                    <span className="ml-2 text-xs text-destructive">
                        {errorAt(errors, 'story_config.pages')}
                    </span>
                )}
            </span>
            <Repeater
                items={config.pages}
                onChange={(pages) => onChange({ ...config, pages })}
                createItem={blankStoryPage}
                addLabel="Add page"
                minItems={1}
                itemLabel={(page) => pageLabel(page)}
                renderItem={(page, pageIndex, updatePage) => {
                    const prefix = `story_config.pages.${pageIndex}`;

                    return (
                        <div className="space-y-4">
                            <Field
                                label="Illustration"
                                error={errorAt(
                                    errors,
                                    `${prefix}.illustration`,
                                )}
                                spanFull
                            >
                                <FileUploadField
                                    type="story-illustration"
                                    value={page.illustration}
                                    onChange={(path) =>
                                        updatePage({ illustration: path })
                                    }
                                />
                            </Field>

                            <Field
                                label="Story text (English)"
                                error={errorAt(errors, `${prefix}.text.en`)}
                                spanFull
                            >
                                <textarea
                                    rows={4}
                                    value={page.text.en}
                                    onChange={(event) =>
                                        updatePage({
                                            text: {
                                                ...page.text,
                                                en: event.target.value,
                                            },
                                        })
                                    }
                                    className={textareaClass}
                                />
                            </Field>

                            <Field
                                label="Story text (Amharic)"
                                error={errorAt(errors, `${prefix}.text.am`)}
                                helperText="Shown when the UI language is Amharic. Falls back to English if empty."
                                spanFull
                            >
                                <textarea
                                    rows={4}
                                    value={page.text.am}
                                    onChange={(event) =>
                                        updatePage({
                                            text: {
                                                ...page.text,
                                                am: event.target.value,
                                            },
                                        })
                                    }
                                    className={textareaClass}
                                />
                            </Field>

                            <VoiceUploads
                                value={page.voice}
                                onChange={(voice) => updatePage({ voice })}
                                enLabel="Narration (English)"
                                amLabel="Narration (Amharic)"
                                enError={errorAt(errors, `${prefix}.voice.en`)}
                                amError={errorAt(errors, `${prefix}.voice.am`)}
                            />
                        </div>
                    );
                }}
            />
        </div>
    );
}
