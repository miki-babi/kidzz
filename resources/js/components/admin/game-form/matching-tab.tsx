import { ColorInput } from '@/components/admin/color-input';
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
    MatchingChoice,
    MatchingConfig,
    MatchingFace,
    MatchingRound,
} from '@/types/admin';
import { errorAt } from './shared';
import type { Keyed, SkillOption } from './shared';

type KeyedRound = Keyed<
    Omit<MatchingRound, 'choices' | 'voice'> & {
        choices: Keyed<MatchingChoice>[];
        voice: { en: string | null; am: string | null };
    }
>;

export type MatchingConfigState = Omit<MatchingConfig, 'rounds'> & {
    rounds: KeyedRound[];
};

export function blankChoice(): Omit<Keyed<MatchingChoice>, '_key'> {
    return {
        key: '',
        label: '',
        type: 'image',
        asset: null,
        color: null,
    };
}

export function blankRound(): Omit<KeyedRound, '_key'> {
    return {
        center: { label: '', type: 'image', asset: null, color: null },
        choices: [],
        correct_key: null,
        voice: { en: null, am: null },
    };
}

function FaceEditor({
    face,
    onChange,
    uploadType,
    errors,
    errorPrefix,
    includeKey,
}: {
    face: MatchingFace & { key?: string };
    onChange: (face: MatchingFace & { key?: string }) => void;
    uploadType: 'matching-asset';
    errors: Record<string, string>;
    errorPrefix: string;
    includeKey: boolean;
}) {
    return (
        <div className="grid gap-3 sm:grid-cols-2">
            {includeKey && (
                <Field
                    label="Key"
                    error={errorAt(errors, `${errorPrefix}.key`)}
                    helperText="Stable id within this round."
                >
                    <Input
                        value={face.key ?? ''}
                        maxLength={64}
                        onChange={(event) =>
                            onChange({ ...face, key: event.target.value })
                        }
                    />
                </Field>
            )}
            <Field
                label="Label"
                error={errorAt(errors, `${errorPrefix}.label`)}
            >
                <Input
                    value={face.label}
                    maxLength={255}
                    onChange={(event) =>
                        onChange({ ...face, label: event.target.value })
                    }
                />
            </Field>
            <Field label="Type" error={errorAt(errors, `${errorPrefix}.type`)}>
                <Select
                    value={face.type}
                    onValueChange={(value) =>
                        onChange({
                            ...face,
                            type: value as 'image' | 'color',
                        })
                    }
                >
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="image">Image</SelectItem>
                        <SelectItem value="color">Color</SelectItem>
                    </SelectContent>
                </Select>
            </Field>
            {face.type === 'image' ? (
                <Field
                    label="Image / SVG"
                    error={errorAt(errors, `${errorPrefix}.asset`)}
                >
                    <FileUploadField
                        type={uploadType}
                        value={face.asset}
                        onChange={(path) => onChange({ ...face, asset: path })}
                    />
                </Field>
            ) : (
                <Field
                    label="Color"
                    error={errorAt(errors, `${errorPrefix}.color`)}
                >
                    <ColorInput
                        value={face.color}
                        onChange={(color) => onChange({ ...face, color })}
                    />
                </Field>
            )}
        </div>
    );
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
    const prefix = `matching_config.rounds.${roundIndex}`;

    const choiceOptions = round.choices
        .filter((choice) => choice.key.trim() !== '')
        .map((choice) => ({
            value: choice.key,
            label: choice.label.trim() !== '' ? choice.label : choice.key,
        }));

    return (
        <div className="space-y-4">
            <fieldset className="space-y-3 rounded-md border border-input p-3">
                <legend className="px-1 text-xs font-semibold text-muted-foreground">
                    Center (drag source)
                </legend>
                <FaceEditor
                    face={round.center}
                    onChange={(center) =>
                        updateRound({ center: center as MatchingFace })
                    }
                    uploadType="matching-asset"
                    errors={errors}
                    errorPrefix={`${prefix}.center`}
                    includeKey={false}
                />
            </fieldset>

            <div className="space-y-2">
                <span className="text-sm font-medium">
                    Right-side choices
                    {errorAt(errors, `${prefix}.choices`) && (
                        <span className="ml-2 text-xs text-destructive">
                            {errorAt(errors, `${prefix}.choices`)}
                        </span>
                    )}
                </span>
                <Repeater
                    items={round.choices}
                    onChange={(choices) => updateRound({ choices })}
                    createItem={blankChoice}
                    addLabel="Add choice"
                    minItems={2}
                    itemLabel={(choice) =>
                        choice.label.trim() !== ''
                            ? choice.label
                            : choice.key.trim() !== ''
                              ? choice.key
                              : 'Choice'
                    }
                    renderItem={(choice, choiceIndex, updateChoice) => (
                        <FaceEditor
                            face={choice}
                            onChange={(next) =>
                                updateChoice(
                                    next as Partial<Keyed<MatchingChoice>>,
                                )
                            }
                            uploadType="matching-asset"
                            errors={errors}
                            errorPrefix={`${prefix}.choices.${choiceIndex}`}
                            includeKey
                        />
                    )}
                />
            </div>

            <Field
                label="Correct choice"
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
                        <SelectValue placeholder="Select the correct choice" />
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
                enLabel="Round voice (English)"
                amLabel="Round voice (Amharic)"
                enError={errorAt(errors, `${prefix}.voice.en`)}
                amError={errorAt(errors, `${prefix}.voice.am`)}
            />
        </div>
    );
}

export function MatchingTab({
    config,
    onChange,
    skills,
    errors,
}: {
    config: MatchingConfigState;
    onChange: (config: MatchingConfigState) => void;
    skills: SkillOption[];
    errors: Record<string, string>;
}) {
    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
                <Field
                    label="Instruction"
                    error={errorAt(errors, 'matching_config.instruction')}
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
                    error={errorAt(errors, 'matching_config.skill')}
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
                    {errorAt(errors, 'matching_config.rounds') && (
                        <span className="ml-2 text-xs text-destructive">
                            {errorAt(errors, 'matching_config.rounds')}
                        </span>
                    )}
                </span>
                <Repeater
                    items={config.rounds}
                    onChange={(rounds) => onChange({ ...config, rounds })}
                    createItem={blankRound}
                    addLabel="Add round"
                    minItems={1}
                    itemLabel={(round) =>
                        round.center.label.trim() !== ''
                            ? round.center.label
                            : 'Round'
                    }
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
