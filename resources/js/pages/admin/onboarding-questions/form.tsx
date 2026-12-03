import { Head, Link, setLayoutProps, useForm } from '@inertiajs/react';
import {
    edit as editQuestion,
    index as questionsIndex,
    store as storeQuestion,
    update as updateQuestion,
} from '@/actions/App/Http/Controllers/Admin/OnboardingQuestionController';
import { Field } from '@/components/admin/field';
import { errorAt } from '@/components/admin/game-form/shared';
import type { Keyed } from '@/components/admin/game-form/shared';
import {
    Repeater,
    stripRepeaterKeys,
    withRepeaterKeys,
} from '@/components/admin/repeater';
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

type ChoiceScore = {
    skill_id: number | null;
    score: number | null;
};

type Choice = {
    id: number | null;
    label: string;
    value: string;
    order: number;
    choice_scores: Keyed<ChoiceScore>[];
};

type QuestionPayload = {
    id: number;
    question: string;
    step_id: number;
    type: string;
    is_required: boolean;
    order: number;
    placeholder: string | null;
    profile_key: string | null;
    default_choice_index: number | null;
    choices: {
        id: number;
        label: string;
        value: string;
        order: number;
        choice_scores: { skill_id: number; score: number }[];
    }[];
};

type FormData = {
    question: string;
    step_id: number;
    type: string;
    is_required: boolean;
    order: number;
    placeholder: string;
    profile_key: string;
    default_choice_index: number | null;
    choices: Keyed<Choice>[];
};

function blankChoice(order: number): Omit<Keyed<Choice>, '_key'> {
    return {
        id: null,
        label: '',
        value: '',
        order,
        choice_scores: [],
    };
}

export default function OnboardingQuestionForm({
    question,
    types,
    skills,
}: {
    question: QuestionPayload | null;
    types: { value: string; label: string }[];
    skills: { id: number; name: string }[];
}) {
    const editing = question !== null;

    setLayoutProps({
        breadcrumbs: [
            { title: 'Onboarding Questions', href: questionsIndex.url() },
            {
                title: editing
                    ? `Edit question #${question.id}`
                    : 'New question',
                href: editing ? editQuestion.url(question.id) : '#',
            },
        ],
    });

    const initialChoices: Keyed<Choice>[] = (question?.choices ?? []).map(
        (choice) => ({
            ...choice,
            choice_scores: withRepeaterKeys(
                choice.choice_scores,
            ) as Keyed<ChoiceScore>[],
            _key: `choice-${choice.id}`,
        }),
    );

    const { data, setData, post, put, processing, errors, transform } =
        useForm<FormData>({
            question: question?.question ?? '',
            step_id: question?.step_id ?? 1,
            type: question?.type ?? 'single_choice',
            is_required: question?.is_required ?? true,
            order: question?.order ?? 0,
            placeholder: question?.placeholder ?? '',
            profile_key: question?.profile_key ?? '',
            default_choice_index: question?.default_choice_index ?? null,
            choices: initialChoices,
        });

    transform((formData) => stripRepeaterKeys({ ...formData }));

    function submit(event: React.FormEvent) {
        event.preventDefault();

        if (editing) {
            put(updateQuestion.url(question.id), { preserveScroll: true });
        } else {
            post(storeQuestion.url());
        }
    }

    const defaultChoiceOptions = data.choices
        .map((choice, index) => ({
            index,
            label:
                choice.label.trim() !== ''
                    ? choice.label
                    : `Choice ${index + 1}`,
        }))
        .filter((option) => data.choices[option.index].label.trim() !== '');

    return (
        <>
            <Head
                title={
                    editing ? `Edit question #${question.id}` : 'New question'
                }
            />

            <div className="mx-auto max-w-3xl">
                <h1 className="mb-6 text-xl font-bold">
                    {editing ? `Edit question #${question.id}` : 'New question'}
                </h1>

                <form onSubmit={submit} className="space-y-5">
                    <Field
                        label="Question"
                        error={errorAt(errors, 'question')}
                        htmlFor="question"
                        spanFull
                    >
                        <Input
                            id="question"
                            value={data.question}
                            onChange={(event) =>
                                setData('question', event.target.value)
                            }
                            required
                        />
                    </Field>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                            label="Step id"
                            error={errorAt(errors, 'step_id')}
                            htmlFor="step_id"
                        >
                            <Input
                                id="step_id"
                                type="number"
                                min={0}
                                value={data.step_id}
                                onChange={(event) =>
                                    setData(
                                        'step_id',
                                        Number(event.target.value),
                                    )
                                }
                                required
                            />
                        </Field>
                        <Field label="Type" error={errorAt(errors, 'type')}>
                            <Select
                                value={data.type}
                                onValueChange={(value) =>
                                    setData('type', value)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {types.map((type) => (
                                        <SelectItem
                                            key={type.value}
                                            value={type.value}
                                        >
                                            {type.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                        <Field
                            label="Order"
                            error={errorAt(errors, 'order')}
                            htmlFor="order"
                        >
                            <Input
                                id="order"
                                type="number"
                                value={data.order}
                                onChange={(event) =>
                                    setData('order', Number(event.target.value))
                                }
                                required
                            />
                        </Field>
                        <div className="flex items-end gap-2 pb-2">
                            <Checkbox
                                id="is_required"
                                checked={data.is_required}
                                onCheckedChange={(checked) =>
                                    setData('is_required', checked === true)
                                }
                            />
                            <Label htmlFor="is_required">Required</Label>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                            label="Dropdown placeholder"
                            error={errorAt(errors, 'placeholder')}
                            htmlFor="placeholder"
                        >
                            <Input
                                id="placeholder"
                                value={data.placeholder}
                                maxLength={255}
                                placeholder="Select an option..."
                                onChange={(event) =>
                                    setData('placeholder', event.target.value)
                                }
                            />
                        </Field>
                        <Field
                            label="Profile field key"
                            error={errorAt(errors, 'profile_key')}
                            htmlFor="profile_key"
                            helperText="Maps answers to user profile fields. Use step_id 0 for hidden profile questions."
                        >
                            <Input
                                id="profile_key"
                                value={data.profile_key}
                                maxLength={255}
                                placeholder="child_name"
                                onChange={(event) =>
                                    setData('profile_key', event.target.value)
                                }
                            />
                        </Field>
                    </div>

                    <Field
                        label="Default choice"
                        error={errorAt(errors, 'default_choice_index')}
                        helperText="Works for new questions too — choices remap after save."
                    >
                        <Select
                            value={
                                data.default_choice_index !== null
                                    ? String(data.default_choice_index)
                                    : 'none'
                            }
                            onValueChange={(value) =>
                                setData(
                                    'default_choice_index',
                                    value === 'none' ? null : Number(value),
                                )
                            }
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="No default" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">No default</SelectItem>
                                {defaultChoiceOptions.map((option) => (
                                    <SelectItem
                                        key={option.index}
                                        value={String(option.index)}
                                    >
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>

                    <div className="space-y-2">
                        <span className="text-sm font-medium">Choices</span>
                        <Repeater
                            items={data.choices}
                            onChange={(choices) => setData('choices', choices)}
                            createItem={() => blankChoice(data.choices.length)}
                            addLabel="Add choice"
                            itemLabel={(choice) =>
                                choice.label.trim() !== ''
                                    ? choice.label
                                    : 'Choice'
                            }
                            renderItem={(choice, choiceIndex, updateChoice) => {
                                const prefix = `choices.${choiceIndex}`;

                                return (
                                    <div className="space-y-4">
                                        <div className="grid gap-3 sm:grid-cols-3">
                                            <Field
                                                label="Label"
                                                error={errorAt(
                                                    errors,
                                                    `${prefix}.label`,
                                                )}
                                            >
                                                <Input
                                                    value={choice.label}
                                                    onChange={(event) =>
                                                        updateChoice({
                                                            label: event.target
                                                                .value,
                                                        })
                                                    }
                                                />
                                            </Field>
                                            <Field
                                                label="Value"
                                                error={errorAt(
                                                    errors,
                                                    `${prefix}.value`,
                                                )}
                                            >
                                                <Input
                                                    value={choice.value}
                                                    onChange={(event) =>
                                                        updateChoice({
                                                            value: event.target
                                                                .value,
                                                        })
                                                    }
                                                />
                                            </Field>
                                            <Field
                                                label="Order"
                                                error={errorAt(
                                                    errors,
                                                    `${prefix}.order`,
                                                )}
                                            >
                                                <Input
                                                    type="number"
                                                    value={choice.order}
                                                    onChange={(event) =>
                                                        updateChoice({
                                                            order: Number(
                                                                event.target
                                                                    .value,
                                                            ),
                                                        })
                                                    }
                                                />
                                            </Field>
                                        </div>

                                        <div className="space-y-2">
                                            <span className="text-sm font-medium">
                                                Skill scores
                                            </span>
                                            <Repeater
                                                items={choice.choice_scores}
                                                onChange={(choice_scores) =>
                                                    updateChoice({
                                                        choice_scores,
                                                    })
                                                }
                                                createItem={() => ({
                                                    skill_id: null,
                                                    score: 0,
                                                })}
                                                addLabel="Add skill"
                                                itemLabel={(score) =>
                                                    skills.find(
                                                        (skill) =>
                                                            skill.id ===
                                                            score.skill_id,
                                                    )?.name ?? 'Skill score'
                                                }
                                                renderItem={(
                                                    scoreRow,
                                                    scoreIndex,
                                                    updateScore,
                                                ) => {
                                                    const scorePrefix = `${prefix}.choice_scores.${scoreIndex}`;

                                                    return (
                                                        <div className="grid gap-3 sm:grid-cols-2">
                                                            <Field
                                                                label="Skill"
                                                                error={errorAt(
                                                                    errors,
                                                                    `${scorePrefix}.skill_id`,
                                                                )}
                                                            >
                                                                <Select
                                                                    value={
                                                                        scoreRow.skill_id !==
                                                                        null
                                                                            ? String(
                                                                                  scoreRow.skill_id,
                                                                              )
                                                                            : undefined
                                                                    }
                                                                    onValueChange={(
                                                                        value,
                                                                    ) =>
                                                                        updateScore(
                                                                            {
                                                                                skill_id:
                                                                                    Number(
                                                                                        value,
                                                                                    ),
                                                                            },
                                                                        )
                                                                    }
                                                                >
                                                                    <SelectTrigger>
                                                                        <SelectValue placeholder="Select a skill" />
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        {skills.map(
                                                                            (
                                                                                skill,
                                                                            ) => (
                                                                                <SelectItem
                                                                                    key={
                                                                                        skill.id
                                                                                    }
                                                                                    value={String(
                                                                                        skill.id,
                                                                                    )}
                                                                                >
                                                                                    {
                                                                                        skill.name
                                                                                    }
                                                                                </SelectItem>
                                                                            ),
                                                                        )}
                                                                    </SelectContent>
                                                                </Select>
                                                            </Field>
                                                            <Field
                                                                label="Score"
                                                                error={errorAt(
                                                                    errors,
                                                                    `${scorePrefix}.score`,
                                                                )}
                                                            >
                                                                <Input
                                                                    type="number"
                                                                    value={
                                                                        scoreRow.score ??
                                                                        ''
                                                                    }
                                                                    onChange={(
                                                                        event,
                                                                    ) =>
                                                                        updateScore(
                                                                            {
                                                                                score:
                                                                                    event
                                                                                        .target
                                                                                        .value ===
                                                                                    ''
                                                                                        ? null
                                                                                        : Number(
                                                                                              event
                                                                                                  .target
                                                                                                  .value,
                                                                                          ),
                                                                            },
                                                                        )
                                                                    }
                                                                />
                                                            </Field>
                                                        </div>
                                                    );
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            }}
                        />
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                        <Button type="submit" disabled={processing}>
                            {processing
                                ? 'Saving…'
                                : editing
                                  ? 'Save question'
                                  : 'Create question'}
                        </Button>
                        <Button asChild variant="outline">
                            <Link href={questionsIndex.url()}>Cancel</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}
