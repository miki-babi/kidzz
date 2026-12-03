import { Field } from '@/components/admin/field';
import { FileUploadField } from '@/components/admin/file-upload-field';
import { Repeater } from '@/components/admin/repeater';
import { VoiceUploads } from '@/components/admin/voice-uploads';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type {
    EmotionChoice,
    EmotionsConfig,
    EmotionRound,
} from '@/types/admin';
import { errorAt } from './shared';
import type { Keyed, SkillOption } from './shared';

type KeyedRound = Keyed<
    Omit<EmotionRound, 'choices' | 'voice'> & {
        choices: Keyed<EmotionChoice>[];
        voice: { en: string | null; am: string | null };
    }
>;

export type EmotionsConfigState = Omit<EmotionsConfig, 'rounds'> & {
    rounds: KeyedRound[];
};

export function blankEmotionChoice(): Omit<Keyed<EmotionChoice>, '_key'> {
    return {
        key: '',
        label: '',
        media_type: 'image',
        asset: null,
    };
}

export function blankEmotionRound(): Omit<KeyedRound, '_key'> {
    return {
        instruction: '',
        choices: [],
        correct_key: null,
        voice: { en: null, am: null },
    };
}

function roundLabel(round: KeyedRound): string {
    if (round.instruction.trim() !== '') {
        return round.instruction;
    }

    const correctKey = round.correct_key ?? '';

    if (correctKey === '') {
        return 'Round';
    }

    const match = round.choices.find((choice) => choice.key === correctKey);

    return match?.label ?? correctKey;
}

function RoundEditor({
    round,
    roundIndex,
    updateRound,
    errors,
}: {
    round: KeyedRound;
    roundIndex: number;
    updateRound: (patch: Partial<KeyedRound>) => void;
    errors: Record<string, string>;
}) {
    const prefix = `emotions_config.rounds.${roundIndex}`;

    const choiceOptions = round.choices
        .filter((choice) => choice.key.trim() !== '')
        .map((choice) => ({
            value: choice.key,
            label: choice.label.trim() !== '' ? choice.label : choice.key,
        }));

    return (
        <div className="space-y-4">
            <Field
                label="Round instruction"
                error={errorAt(errors, `${prefix}.instruction`)}
                helperText="Shown on screen and used as TTS fallback for this round."
                spanFull
            >
                <Input
                    value={round.instruction}
                    maxLength={255}
                    onChange={(event) =>
                        updateRound({ instruction: event.target.value })
                    }
                />
            </Field>

            <div className="space-y-2">
                <span className="text-sm font-medium">
                    Face choices
                    {errorAt(errors, `${prefix}.choices`) && (
                        <span className="ml-2 text-xs text-destructive">
                            {errorAt(errors, `${prefix}.choices`)}
                        </span>
                    )}
                </span>
                <Repeater
                    items={round.choices}
                    onChange={(choices) => updateRound({ choices })}
                    createItem={blankEmotionChoice}
                    addLabel="Add face"
                    minItems={2}
                    itemLabel={(choice) =>
                        choice.label.trim() !== ''
                            ? choice.label
                            : choice.key.trim() !== ''
                              ? choice.key
                              : 'Face'
                    }
                    renderItem={(choice, choiceIndex, updateChoice) => {
                        const choicePrefix = `${prefix}.choices.${choiceIndex}`;

                        return (
                            <div className="grid gap-3 sm:grid-cols-2">
                                <Field
                                    label="Key"
                                    error={errorAt(
                                        errors,
                                        `${choicePrefix}.key`,
                                    )}
                                >
                                    <Input
                                        value={choice.key}
                                        maxLength={64}
                                        onChange={(event) =>
                                            updateChoice({
                                                key: event.target.value,
                                            })
                                        }
                                    />
                                </Field>
                                <Field
                                    label="Label"
                                    error={errorAt(
                                        errors,
                                        `${choicePrefix}.label`,
                                    )}
                                >
                                    <Input
                                        value={choice.label}
                                        maxLength={255}
                                        onChange={(event) =>
                                            updateChoice({
                                                label: event.target.value,
                                            })
                                        }
                                    />
                                </Field>
                                <Field
                                    label="Media type"
                                    error={errorAt(
                                        errors,
                                        `${choicePrefix}.media_type`,
                                    )}
                                >
                                    <Select
                                        value={choice.media_type}
                                        onValueChange={(value) =>
                                            updateChoice({
                                                media_type: value as
                                                    | 'image'
                                                    | 'video',
                                            })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="image">
                                                Image
                                            </SelectItem>
                                            <SelectItem value="video">
                                                Video
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </Field>
                                <Field
                                    label="Face media"
                                    error={errorAt(
                                        errors,
                                        `${choicePrefix}.asset`,
                                    )}
                                    helperText="Face image (PNG, JPEG, WebP, SVG) or short muted video (MP4, WebM, MOV)."
                                    spanFull
                                >
                                    <FileUploadField
                                        type="emotion-asset"
                                        value={choice.asset}
                                        onChange={(path) =>
                                            updateChoice({ asset: path })
                                        }
                                    />
                                </Field>
                            </div>
                        );
                    }}
                />
            </div>

            <Field
                label="Correct face"
                error={errorAt(errors, `${prefix}.correct_key`)}
                helperText="Options update live as you edit the choices above."
            >
                <Select
                    value={round.correct_key ?? undefined}
                    onValueChange={(value) =>
                        updateRound({ correct_key: value })
                    }
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Select the correct face" />
                    </SelectTrigger>
                    <SelectContent>
                        {choiceOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </Field>

            <VoiceUploads
                value={round.voice}
                onChange={(voice) => updateRound({ voice })}
                enLabel="Round instruction voice (English)"
                amLabel="Round instruction voice (Amharic)"
                enError={errorAt(errors, `${prefix}.voice.en`)}
                amError={errorAt(errors, `${prefix}.voice.am`)}
            />
        </div>
    );
}

export function EmotionsTab({
    config,
    onChange,
    skills,
    errors,
}: {
    config: EmotionsConfigState;
    onChange: (config: EmotionsConfigState) => void;
    skills: SkillOption[];
    errors: Record<string, string>;
}) {
    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
                <Field
                    label="Instruction"
                    error={errorAt(errors, 'emotions_config.instruction')}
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
                    error={errorAt(errors, 'emotions_config.skill')}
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
                    {errorAt(errors, 'emotions_config.rounds') && (
                        <span className="ml-2 text-xs text-destructive">
                            {errorAt(errors, 'emotions_config.rounds')}
                        </span>
                    )}
                </span>
                <Repeater
                    items={config.rounds}
                    onChange={(rounds) => onChange({ ...config, rounds })}
                    createItem={blankEmotionRound}
                    addLabel="Add round"
                    minItems={1}
                    itemLabel={(round) => roundLabel(round)}
                    renderItem={(round, roundIndex, updateRound) => (
                        <RoundEditor
                            round={round}
                            roundIndex={roundIndex}
                            updateRound={updateRound}
                            errors={errors}
                        />
                    )}
                />
            </div>
        </div>
    );
}
