import { useMemo, useState } from 'react';
import { Field } from '@/components/admin/field';
import { Repeater } from '@/components/admin/repeater';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type {
    SkillAwardEntry,
    SkillRegressionEntry,
    TargetSkillEntry,
} from '@/types/admin';
import { errorAt } from './shared';
import type { Keyed, SkillOption } from './shared';

function skillName(skills: SkillOption[], id: number | null): string {
    return skills.find((skill) => skill.id === id)?.name ?? 'Entry';
}

function SkillSelect({
    value,
    onChange,
    skills,
}: {
    value: number | null;
    onChange: (id: number | null) => void;
    skills: SkillOption[];
}) {
    return (
        <Select
            value={value !== null ? String(value) : undefined}
            onValueChange={(next) => onChange(Number(next))}
        >
            <SelectTrigger>
                <SelectValue placeholder="Select a skill" />
            </SelectTrigger>
            <SelectContent>
                {skills.map((skill) => (
                    <SelectItem key={skill.id} value={String(skill.id)}>
                        {skill.name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

export function TargetSkillsTab({
    value,
    onChange,
    skills,
    errors,
}: {
    value: Keyed<TargetSkillEntry>[];
    onChange: (entries: Keyed<TargetSkillEntry>[]) => void;
    skills: SkillOption[];
    errors: Record<string, string>;
}) {
    return (
        <div className="space-y-2">
            {errorAt(errors, 'target_skills') && (
                <p className="text-xs text-destructive">
                    {errorAt(errors, 'target_skills')}
                </p>
            )}
            <Repeater
                items={value}
                onChange={onChange}
                createItem={() => ({ skill_id: null, score_range: '' })}
                addLabel="Add skill"
                itemLabel={(entry) => skillName(skills, entry.skill_id)}
                renderItem={(entry, index, update) => (
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Field
                            label="Skill"
                            error={errorAt(
                                errors,
                                `target_skills.${index}.skill_id`,
                            )}
                        >
                            <SkillSelect
                                value={entry.skill_id}
                                onChange={(id) => update({ skill_id: id })}
                                skills={skills}
                            />
                        </Field>
                        <Field
                            label="Score range"
                            error={errorAt(
                                errors,
                                `target_skills.${index}.score_range`,
                            )}
                        >
                            <Input
                                value={entry.score_range}
                                placeholder="e.g. 2-20"
                                onChange={(event) =>
                                    update({ score_range: event.target.value })
                                }
                            />
                        </Field>
                    </div>
                )}
            />
        </div>
    );
}

export function SkillAwardsTab({
    value,
    onChange,
    skills,
    errors,
}: {
    value: Keyed<SkillAwardEntry>[];
    onChange: (entries: Keyed<SkillAwardEntry>[]) => void;
    skills: SkillOption[];
    errors: Record<string, string>;
}) {
    return (
        <Repeater
            items={value}
            onChange={onChange}
            createItem={() => ({ skill_id: null, award: 1 })}
            addLabel="Add skill award"
            itemLabel={(entry) => skillName(skills, entry.skill_id)}
            renderItem={(entry, index, update) => (
                <div className="grid gap-3 sm:grid-cols-2">
                    <Field
                        label="Skill"
                        error={errorAt(
                            errors,
                            `skill_awards.${index}.skill_id`,
                        )}
                    >
                        <SkillSelect
                            value={entry.skill_id}
                            onChange={(id) => update({ skill_id: id })}
                            skills={skills}
                        />
                    </Field>
                    <Field
                        label="Award"
                        error={errorAt(errors, `skill_awards.${index}.award`)}
                    >
                        <Input
                            type="number"
                            min={0}
                            value={entry.award ?? ''}
                            onChange={(event) =>
                                update({
                                    award:
                                        event.target.value === ''
                                            ? null
                                            : Number(event.target.value),
                                })
                            }
                        />
                    </Field>
                </div>
            )}
        />
    );
}

export function RegressionsTab({
    hintThreshold,
    retryThreshold,
    scoreRegression,
    skillRegressions,
    onChangeField,
    onChangeSkillRegressions,
    skills,
    errors,
}: {
    hintThreshold: number | null;
    retryThreshold: number | null;
    scoreRegression: number;
    skillRegressions: Keyed<SkillRegressionEntry>[];
    onChangeField: (
        field:
            | 'hint_penalty_threshold'
            | 'retry_penalty_threshold'
            | 'score_regression',
        value: number | null,
    ) => void;
    onChangeSkillRegressions: (entries: Keyed<SkillRegressionEntry>[]) => void;
    skills: SkillOption[];
    errors: Record<string, string>;
}) {
    const [previewHints, setPreviewHints] = useState(0);
    const [previewRetries, setPreviewRetries] = useState(0);

    // Live multiplier preview — pure client-side arithmetic, no round-trips.
    const preview = useMemo(() => {
        const hintMultiplier =
            hintThreshold && hintThreshold > 0
                ? Math.floor(previewHints / hintThreshold)
                : 0;
        const retryMultiplier =
            retryThreshold && retryThreshold > 0
                ? Math.floor(previewRetries / retryThreshold)
                : 0;
        const total = hintMultiplier + retryMultiplier;
        const deduction = total * scoreRegression;

        const hintFormula =
            hintThreshold && hintThreshold > 0
                ? `floor(${previewHints}/${hintThreshold}) = ${hintMultiplier}`
                : 'disabled = 0';
        const retryFormula =
            retryThreshold && retryThreshold > 0
                ? `floor(${previewRetries}/${retryThreshold}) = ${retryMultiplier}`
                : 'disabled = 0';

        return `Hints: ${hintFormula}; Retries: ${retryFormula}; Multiplier = ${total}; Score deduction = ${total} x ${scoreRegression} = ${deduction}.`;
    }, [
        hintThreshold,
        retryThreshold,
        scoreRegression,
        previewHints,
        previewRetries,
    ]);

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
                <Field
                    label="Hint penalty threshold"
                    error={errorAt(errors, 'hint_penalty_threshold')}
                    helperText="Every N hints adds +1 to multiplier. Empty disables hint penalties."
                >
                    <Input
                        type="number"
                        min={1}
                        value={hintThreshold ?? ''}
                        placeholder="e.g. 2"
                        onChange={(event) =>
                            onChangeField(
                                'hint_penalty_threshold',
                                event.target.value === ''
                                    ? null
                                    : Number(event.target.value),
                            )
                        }
                    />
                </Field>
                <Field
                    label="Retry penalty threshold"
                    error={errorAt(errors, 'retry_penalty_threshold')}
                    helperText="Every N retries adds +1 to multiplier. Empty disables retry penalties."
                >
                    <Input
                        type="number"
                        min={1}
                        value={retryThreshold ?? ''}
                        placeholder="e.g. 3"
                        onChange={(event) =>
                            onChangeField(
                                'retry_penalty_threshold',
                                event.target.value === ''
                                    ? null
                                    : Number(event.target.value),
                            )
                        }
                    />
                </Field>
                <Field
                    label="Score regression"
                    error={errorAt(errors, 'score_regression')}
                    helperText="Final score deduction per multiplier step. 0 keeps score unaffected."
                >
                    <Input
                        type="number"
                        min={0}
                        value={scoreRegression}
                        placeholder="e.g. 1"
                        onChange={(event) =>
                            onChangeField(
                                'score_regression',
                                event.target.value === ''
                                    ? 0
                                    : Number(event.target.value),
                            )
                        }
                    />
                </Field>
            </div>

            <div className="space-y-2 rounded-lg border border-input bg-muted/30 p-4">
                <span className="text-sm font-medium">
                    Live multiplier preview
                </span>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Preview hint count">
                        <Input
                            type="number"
                            min={0}
                            value={previewHints}
                            onChange={(event) =>
                                setPreviewHints(
                                    Math.max(0, Number(event.target.value)),
                                )
                            }
                        />
                    </Field>
                    <Field label="Preview retry count">
                        <Input
                            type="number"
                            min={0}
                            value={previewRetries}
                            onChange={(event) =>
                                setPreviewRetries(
                                    Math.max(0, Number(event.target.value)),
                                )
                            }
                        />
                    </Field>
                </div>
                <p className="font-mono text-xs text-muted-foreground">
                    {preview}
                </p>
            </div>

            <div className="space-y-2">
                <span className="text-sm font-medium">Skill regressions</span>
                <p className="text-xs text-muted-foreground">
                    Each row deducts skill points by: multiplier x regression.
                </p>
                <Repeater
                    items={skillRegressions}
                    onChange={onChangeSkillRegressions}
                    createItem={() => ({ skill_id: null, regression: 1 })}
                    addLabel="Add skill regression"
                    itemLabel={(entry) => skillName(skills, entry.skill_id)}
                    renderItem={(entry, index, update) => (
                        <div className="grid gap-3 sm:grid-cols-2">
                            <Field
                                label="Skill"
                                error={errorAt(
                                    errors,
                                    `skill_regressions.${index}.skill_id`,
                                )}
                            >
                                <SkillSelect
                                    value={entry.skill_id}
                                    onChange={(id) => update({ skill_id: id })}
                                    skills={skills}
                                />
                            </Field>
                            <Field
                                label="Skill points lost per multiplier"
                                error={errorAt(
                                    errors,
                                    `skill_regressions.${index}.regression`,
                                )}
                            >
                                <Input
                                    type="number"
                                    min={1}
                                    value={entry.regression ?? ''}
                                    onChange={(event) =>
                                        update({
                                            regression:
                                                event.target.value === ''
                                                    ? null
                                                    : Number(
                                                          event.target.value,
                                                      ),
                                        })
                                    }
                                />
                            </Field>
                        </div>
                    )}
                />
            </div>
        </div>
    );
}
