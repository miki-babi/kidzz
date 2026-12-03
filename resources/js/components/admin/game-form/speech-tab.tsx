import { Field } from '@/components/admin/field';
import { FileUploadField } from '@/components/admin/file-upload-field';
import { Repeater } from '@/components/admin/repeater';
import { VoiceUploads } from '@/components/admin/voice-uploads';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { SpeechConfig, SpeechRound } from '@/types/admin';
import { errorAt } from './shared';
import type { Keyed, SkillOption } from './shared';

type KeyedRound = Keyed<SpeechRound>;

export type SpeechConfigState = Omit<SpeechConfig, 'rounds'> & {
    rounds: KeyedRound[];
};

export function blankSpeechRound(): Omit<KeyedRound, '_key'> {
    return {
        label: '',
        intended_text: '',
        language: 'amh',
        image: null,
        voice: { en: null, am: null },
    };
}

function roundLabel(round: KeyedRound): string {
    if (round.label.trim() !== '') {
        return round.label;
    }

    return round.intended_text.trim() !== '' ? round.intended_text : 'Round';
}

export function SpeechTab({
    config,
    onChange,
    skills,
    voiceLanguages,
    errors,
}: {
    config: SpeechConfigState;
    onChange: (config: SpeechConfigState) => void;
    skills: SkillOption[];
    voiceLanguages: { value: string; label: string }[];
    errors: Record<string, string>;
}) {
    return (
        <div className="space-y-5">
            <Alert>
                <AlertTitle>Mobile app only</AlertTitle>
                <AlertDescription>
                    Speech games have no browser player. They stay on mobile
                    even if other engines can be shown on web.
                </AlertDescription>
            </Alert>

            <div className="grid gap-4 sm:grid-cols-2">
                <Field
                    label="Instruction"
                    error={errorAt(errors, 'speech_config.instruction')}
                >
                    <Input
                        value={config.instruction}
                        maxLength={255}
                        onChange={(event) =>
                            onChange({
                                ...config,
                                instruction: event.target.value,
                            })
                        }
                    />
                </Field>
                <Field
                    label="Skill"
                    error={errorAt(errors, 'speech_config.skill')}
                >
                    <Select
                        value={config.skill || undefined}
                        onValueChange={(value) =>
                            onChange({ ...config, skill: value })
                        }
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select a skill" />
                        </SelectTrigger>
                        <SelectContent>
                            {skills.map((skill) => (
                                <SelectItem key={skill.slug} value={skill.slug}>
                                    {skill.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
            </div>

            <div className="space-y-2">
                <span className="text-sm font-medium">
                    Rounds
                    {errorAt(errors, 'speech_config.rounds') && (
                        <span className="ml-2 text-xs text-destructive">
                            {errorAt(errors, 'speech_config.rounds')}
                        </span>
                    )}
                </span>
                <Repeater
                    items={config.rounds}
                    onChange={(rounds) => onChange({ ...config, rounds })}
                    createItem={blankSpeechRound}
                    addLabel="Add round"
                    minItems={1}
                    itemLabel={(round) => roundLabel(round)}
                    renderItem={(round, roundIndex, updateRound) => {
                        const prefix = `speech_config.rounds.${roundIndex}`;

                        return (
                            <div className="space-y-4">
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <Field
                                        label="Word / label"
                                        error={errorAt(
                                            errors,
                                            `${prefix}.label`,
                                        )}
                                        helperText="Shown on screen for the child."
                                    >
                                        <Input
                                            value={round.label}
                                            maxLength={255}
                                            onChange={(event) =>
                                                updateRound({
                                                    label: event.target.value,
                                                })
                                            }
                                        />
                                    </Field>
                                    <Field
                                        label="Speech language"
                                        error={errorAt(
                                            errors,
                                            `${prefix}.language`,
                                        )}
                                    >
                                        <Select
                                            value={round.language}
                                            onValueChange={(value) =>
                                                updateRound({ language: value })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {voiceLanguages.map(
                                                    (language) => (
                                                        <SelectItem
                                                            key={language.value}
                                                            value={
                                                                language.value
                                                            }
                                                        >
                                                            {language.label}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                </div>

                                <Field
                                    label="Intended text"
                                    error={errorAt(
                                        errors,
                                        `${prefix}.intended_text`,
                                    )}
                                    helperText="Exact phrase sent to voice verification."
                                    spanFull
                                >
                                    <Input
                                        value={round.intended_text}
                                        maxLength={500}
                                        onChange={(event) =>
                                            updateRound({
                                                intended_text:
                                                    event.target.value,
                                            })
                                        }
                                    />
                                </Field>

                                <Field
                                    label="Image"
                                    error={errorAt(errors, `${prefix}.image`)}
                                    helperText="Optional picture of the word."
                                    spanFull
                                >
                                    <FileUploadField
                                        type="speech-image"
                                        value={round.image}
                                        onChange={(path) =>
                                            updateRound({ image: path })
                                        }
                                    />
                                </Field>

                                <VoiceUploads
                                    value={round.voice}
                                    onChange={(voice) => updateRound({ voice })}
                                    enLabel="Prompt voice (English)"
                                    amLabel="Prompt voice (Amharic)"
                                    enError={errorAt(
                                        errors,
                                        `${prefix}.voice.en`,
                                    )}
                                    amError={errorAt(
                                        errors,
                                        `${prefix}.voice.am`,
                                    )}
                                />
                            </div>
                        );
                    }}
                />
            </div>
        </div>
    );
}
