import { Head, Link, setLayoutProps, useForm } from '@inertiajs/react';
import { AlertTriangle, Brush, ExternalLink, PenSquare } from 'lucide-react';
import {
    create as createGame,
    edit as editGame,
    index as gamesIndex,
    store as storeGame,
    update as updateGame,
} from '@/actions/App/Http/Controllers/Admin/GameController';
import { Field } from '@/components/admin/field';
import { FileUploadField } from '@/components/admin/file-upload-field';
import { FormTabs } from '@/components/admin/form-tabs';
import {
    blankEmotionRound,
    EmotionsTab,
} from '@/components/admin/game-form/emotions-tab';
import type { EmotionsConfigState } from '@/components/admin/game-form/emotions-tab';
import {
    blankRound,
    MatchingTab,
} from '@/components/admin/game-form/matching-tab';
import type { MatchingConfigState } from '@/components/admin/game-form/matching-tab';
import {
    RegressionsTab,
    SkillAwardsTab,
    TargetSkillsTab,
} from '@/components/admin/game-form/metadata-tabs';
import { errorAt } from '@/components/admin/game-form/shared';
import type { Keyed, SkillOption } from '@/components/admin/game-form/shared';
import {
    blankSpeechRound,
    SpeechTab,
} from '@/components/admin/game-form/speech-tab';
import type { SpeechConfigState } from '@/components/admin/game-form/speech-tab';
import {
    blankStoryPage,
    StoryTab,
} from '@/components/admin/game-form/story-tab';
import type { StoryConfigState } from '@/components/admin/game-form/story-tab';
import { KeyValueRepeater } from '@/components/admin/key-value-repeater';
import {
    stripRepeaterKeys,
    withRepeaterKeys,
} from '@/components/admin/repeater';
import { StringListEditor } from '@/components/admin/string-list-editor';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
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
import { edit as shadingBuilderEdit } from '@/routes/shading/builder';
import { edit as tracingBuilderEdit } from '@/routes/tracing/builder';
import type {
    AdminGame,
    GameEngineValue,
    GameStatusValue,
    KeyValueEntry,
    SkillAwardEntry,
    SkillRegressionEntry,
    TargetSkillEntry,
} from '@/types/admin';

type GameFormData = {
    name: string;
    description: string;
    routePath: string;
    engine: GameEngineValue;
    available_on_web: boolean;
    available_on_mobile: boolean;
    imagePath: string | null;
    category: string;
    status: GameStatusValue;
    level: number;
    min_age: number | null;
    max_age: number | null;
    target_skills: Keyed<TargetSkillEntry>[];
    skill_awards: Keyed<SkillAwardEntry>[];
    skill_regressions: Keyed<SkillRegressionEntry>[];
    hints: string[];
    hint_penalty_threshold: number | null;
    retry_penalty_threshold: number | null;
    score_regression: number;
    learning_objectives: string[];
    sensory_characteristics: KeyValueEntry[];
    gameplay: KeyValueEntry[];
    matching_config: MatchingConfigState;
    emotions_config: EmotionsConfigState;
    story_config: StoryConfigState;
    speech_config: SpeechConfigState;
};

type GameFormProps = {
    game: AdminGame | null;
    engines: { value: string; label: string }[];
    statuses: { value: string; label: string }[];
    levels: { value: number; label: string }[];
    skills: SkillOption[];
    voiceLanguages: { value: string; label: string }[];
};

function keyNested<T>(config: unknown, fallback: T): T {
    if (!config) {
        return fallback;
    }

    const keyed = { ...(config as Record<string, unknown>) };

    if (Array.isArray(keyed.rounds)) {
        keyed.rounds = (keyed.rounds as Record<string, unknown>[]).map(
            (round, roundIndex) => ({
                ...round,
                choices: Array.isArray(round.choices)
                    ? withRepeaterKeys(round.choices as object[])
                    : [],
                _key: `round-${roundIndex}`,
            }),
        );
    }

    if (Array.isArray(keyed.pages)) {
        keyed.pages = withRepeaterKeys(keyed.pages as object[]);
    }

    return keyed as T;
}

function blankMatching(): MatchingConfigState {
    return {
        instruction: 'Drag the matching piece',
        skill: 'matching',
        rounds: withRepeaterKeys([
            blankRound(),
        ]) as MatchingConfigState['rounds'],
    };
}

function blankEmotions(): EmotionsConfigState {
    return {
        instruction: 'Tap the correct face',
        skill: 'communication',
        rounds: withRepeaterKeys([
            blankEmotionRound(),
        ]) as EmotionsConfigState['rounds'],
    };
}

function blankStory(): StoryConfigState {
    return {
        pages: withRepeaterKeys([
            blankStoryPage(),
        ]) as StoryConfigState['pages'],
    };
}

function blankSpeech(): SpeechConfigState {
    return {
        instruction: 'Listen, then say the word',
        skill: 'communication',
        rounds: withRepeaterKeys([
            blankSpeechRound(),
        ]) as SpeechConfigState['rounds'],
    };
}

const textareaClass =
    'flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-visible:outline-none';

export default function GameForm({
    game,
    engines,
    statuses,
    levels,
    skills,
    voiceLanguages,
}: GameFormProps) {
    const editing = game !== null;

    setLayoutProps({
        breadcrumbs: [
            { title: 'Games', href: gamesIndex.url() },
            {
                title: editing ? `Edit ${game.name}` : 'New game',
                href: editing
                    ? editGame.url({ game: game.routePath })
                    : createGame.url(),
            },
        ],
    });

    const { data, setData, post, put, processing, errors, transform } =
        useForm<GameFormData>({
            name: game?.name ?? '',
            description: game?.description ?? '',
            routePath: game?.routePath ?? '',
            engine: game?.engine ?? 'matching',
            available_on_web: game?.available_on_web ?? true,
            available_on_mobile: game?.available_on_mobile ?? true,
            imagePath: game?.imagePath ?? null,
            category: game?.category ?? '',
            status: game?.status ?? 'active',
            level: game?.level ?? 1,
            min_age: game?.min_age ?? null,
            max_age: game?.max_age ?? null,
            target_skills: withRepeaterKeys(
                game?.target_skills,
            ) as Keyed<TargetSkillEntry>[],
            skill_awards: withRepeaterKeys(
                game?.skill_awards,
            ) as Keyed<SkillAwardEntry>[],
            skill_regressions: withRepeaterKeys(
                game?.skill_regressions,
            ) as Keyed<SkillRegressionEntry>[],
            hints: game?.hints ?? [],
            hint_penalty_threshold: game?.hint_penalty_threshold ?? null,
            retry_penalty_threshold: game?.retry_penalty_threshold ?? null,
            score_regression: game?.score_regression ?? 0,
            learning_objectives: game?.learning_objectives ?? [],
            sensory_characteristics: game?.sensory_characteristics ?? [],
            gameplay: game?.gameplay ?? [],
            matching_config: keyNested<MatchingConfigState>(
                game?.matching_config,
                blankMatching(),
            ),
            emotions_config: keyNested<EmotionsConfigState>(
                game?.emotions_config,
                blankEmotions(),
            ),
            story_config: keyNested<StoryConfigState>(
                game?.story_config,
                blankStory(),
            ),
            speech_config: keyNested<SpeechConfigState>(
                game?.speech_config,
                blankSpeech(),
            ),
        });

    transform((formData) => {
        // Strip client-side repeater keys and drop empty string-list rows.
        const cleaned = stripRepeaterKeys({ ...formData }) as GameFormData;

        return {
            ...cleaned,
            hints: cleaned.hints.filter((hint) => hint.trim() !== ''),
            learning_objectives: cleaned.learning_objectives.filter(
                (objective) => objective.trim() !== '',
            ),
            sensory_characteristics: cleaned.sensory_characteristics.filter(
                (entry) => entry.key.trim() !== '',
            ),
            gameplay: cleaned.gameplay.filter(
                (entry) => entry.key.trim() !== '',
            ),
        };
    });

    function submit(event: React.FormEvent) {
        event.preventDefault();

        if (editing) {
            put(updateGame.url({ game: game.routePath }), {
                preserveScroll: true,
            });
        } else {
            post(storeGame.url());
        }
    }

    function changeEngine(engine: GameEngineValue) {
        const patch: Partial<GameFormData> = { engine };

        // Speech games have no browser player — force web off instantly.
        if (engine === 'speech') {
            patch.available_on_web = false;
            patch.available_on_mobile = true;
        }

        setData((previous) => ({ ...previous, ...patch }));
    }

    const isSpeech = data.engine === 'speech';
    const missingCount = Object.keys(errors).length;

    const tabs = [
        {
            id: 'basic',
            label: 'Basic',
            content: (
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                        label="Name"
                        error={errorAt(errors, 'name')}
                        htmlFor="name"
                    >
                        <Input
                            id="name"
                            value={data.name}
                            maxLength={255}
                            onChange={(event) =>
                                setData('name', event.target.value)
                            }
                            required
                        />
                    </Field>
                    <Field
                        label="Route path"
                        error={errorAt(errors, 'routePath')}
                        htmlFor="routePath"
                        helperText="Unique URL slug used by the player apps."
                    >
                        <Input
                            id="routePath"
                            value={data.routePath}
                            maxLength={255}
                            onChange={(event) =>
                                setData('routePath', event.target.value)
                            }
                            required
                        />
                    </Field>
                    <Field
                        label="Description"
                        error={errorAt(errors, 'description')}
                        htmlFor="description"
                        spanFull
                    >
                        <textarea
                            id="description"
                            rows={3}
                            value={data.description}
                            onChange={(event) =>
                                setData('description', event.target.value)
                            }
                            className={textareaClass}
                        />
                    </Field>
                    <Field
                        label="Game engine"
                        error={errorAt(errors, 'engine')}
                    >
                        <Select
                            value={data.engine}
                            onValueChange={(value) =>
                                changeEngine(value as GameEngineValue)
                            }
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {engines.map((engine) => (
                                    <SelectItem
                                        key={engine.value}
                                        value={engine.value}
                                    >
                                        {engine.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                    <fieldset className="space-y-2 rounded-md border border-input p-3">
                        <legend className="px-1 text-xs font-semibold text-muted-foreground">
                            Shown on
                        </legend>
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="available_on_web"
                                    checked={data.available_on_web}
                                    disabled={isSpeech}
                                    onCheckedChange={(checked) =>
                                        setData(
                                            'available_on_web',
                                            checked === true,
                                        )
                                    }
                                />
                                <Label htmlFor="available_on_web">Web</Label>
                            </div>
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="available_on_mobile"
                                    checked={data.available_on_mobile}
                                    onCheckedChange={(checked) =>
                                        setData(
                                            'available_on_mobile',
                                            checked === true,
                                        )
                                    }
                                />
                                <Label htmlFor="available_on_mobile">
                                    Mobile
                                </Label>
                            </div>
                        </div>
                        {isSpeech && (
                            <p className="text-xs text-muted-foreground">
                                Speech games have no browser player.
                            </p>
                        )}
                        {errorAt(errors, 'available_on_web') && (
                            <p className="text-xs text-destructive">
                                {errorAt(errors, 'available_on_web')}
                            </p>
                        )}
                    </fieldset>
                    <Field
                        label="Thumbnail"
                        error={errorAt(errors, 'imagePath')}
                        spanFull
                    >
                        <FileUploadField
                            type="game-thumbnail"
                            value={data.imagePath}
                            onChange={(path) => setData('imagePath', path)}
                        />
                    </Field>
                    <Field
                        label="Category"
                        error={errorAt(errors, 'category')}
                        htmlFor="category"
                    >
                        <Input
                            id="category"
                            value={data.category}
                            maxLength={255}
                            onChange={(event) =>
                                setData('category', event.target.value)
                            }
                        />
                    </Field>
                    <Field label="Status" error={errorAt(errors, 'status')}>
                        <Select
                            value={data.status}
                            onValueChange={(value) =>
                                setData('status', value as GameStatusValue)
                            }
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {statuses.map((status) => (
                                    <SelectItem
                                        key={status.value}
                                        value={status.value}
                                    >
                                        {status.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                    <Field label="Level" error={errorAt(errors, 'level')}>
                        <Select
                            value={String(data.level)}
                            onValueChange={(value) =>
                                setData('level', Number(value))
                            }
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {levels.map((level) => (
                                    <SelectItem
                                        key={level.value}
                                        value={String(level.value)}
                                    >
                                        {level.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                    <Field
                        label="Minimum age"
                        error={errorAt(errors, 'min_age')}
                        htmlFor="min_age"
                    >
                        <Input
                            id="min_age"
                            type="number"
                            min={0}
                            max={255}
                            value={data.min_age ?? ''}
                            onChange={(event) =>
                                setData(
                                    'min_age',
                                    event.target.value === ''
                                        ? null
                                        : Number(event.target.value),
                                )
                            }
                        />
                    </Field>
                    <Field
                        label="Maximum age"
                        error={errorAt(errors, 'max_age')}
                        htmlFor="max_age"
                    >
                        <Input
                            id="max_age"
                            type="number"
                            min={0}
                            max={255}
                            value={data.max_age ?? ''}
                            onChange={(event) =>
                                setData(
                                    'max_age',
                                    event.target.value === ''
                                        ? null
                                        : Number(event.target.value),
                                )
                            }
                        />
                    </Field>
                </div>
            ),
        },
    ];

    if (data.engine === 'matching') {
        tabs.push({
            id: 'matching',
            label: 'Matching',
            content: (
                <MatchingTab
                    config={data.matching_config}
                    onChange={(config) => setData('matching_config', config)}
                    skills={skills}
                    errors={errors as Record<string, string>}
                />
            ),
        });
    }

    if (data.engine === 'emotions') {
        tabs.push({
            id: 'emotions',
            label: 'Emotions',
            content: (
                <EmotionsTab
                    config={data.emotions_config}
                    onChange={(config) => setData('emotions_config', config)}
                    skills={skills}
                    errors={errors as Record<string, string>}
                />
            ),
        });
    }

    if (data.engine === 'story') {
        tabs.push({
            id: 'story',
            label: 'Story',
            content: (
                <StoryTab
                    config={data.story_config}
                    onChange={(config) => setData('story_config', config)}
                    errors={errors as Record<string, string>}
                />
            ),
        });
    }

    if (data.engine === 'speech') {
        tabs.push({
            id: 'speech',
            label: 'Speech',
            content: (
                <SpeechTab
                    config={data.speech_config}
                    onChange={(config) => setData('speech_config', config)}
                    skills={skills}
                    voiceLanguages={voiceLanguages}
                    errors={errors as Record<string, string>}
                />
            ),
        });
    }

    if (data.engine === 'shading') {
        tabs.push({
            id: 'shading',
            label: 'Shading',
            content: (
                <Alert>
                    <Brush className="size-4" />
                    <AlertTitle>No-code shading builder</AlertTitle>
                    <AlertDescription>
                        {editing ? (
                            <Link
                                href={shadingBuilderEdit.url({
                                    game: game.routePath,
                                })}
                                className="inline-flex items-center gap-1 font-medium underline"
                            >
                                Open the artwork, region, rules, preview, and
                                publishing workspace
                                <ExternalLink className="size-3" />
                            </Link>
                        ) : (
                            'Save this game to open the dedicated artwork, region, rules, preview, and publishing workspace.'
                        )}
                    </AlertDescription>
                </Alert>
            ),
        });
    }

    if (data.engine === 'tracing') {
        tabs.push({
            id: 'tracing',
            label: 'Tracing',
            content: (
                <Alert>
                    <PenSquare className="size-4" />
                    <AlertTitle>No-code tracing builder</AlertTitle>
                    <AlertDescription>
                        {editing ? (
                            <Link
                                href={tracingBuilderEdit.url({
                                    game: game.routePath,
                                })}
                                className="inline-flex items-center gap-1 font-medium underline"
                            >
                                Open the word-image, stroke, waypoint, preview,
                                and publishing workspace
                                <ExternalLink className="size-3" />
                            </Link>
                        ) : (
                            'Save this game to open the dedicated word-image, stroke, waypoint, preview, and publishing workspace.'
                        )}
                    </AlertDescription>
                </Alert>
            ),
        });
    }

    tabs.push(
        {
            id: 'target-skills',
            label: 'Target Skills',
            content: (
                <TargetSkillsTab
                    value={data.target_skills}
                    onChange={(entries) => setData('target_skills', entries)}
                    skills={skills}
                    errors={errors as Record<string, string>}
                />
            ),
        },
        {
            id: 'skill-awards',
            label: 'Skill Awards',
            content: (
                <SkillAwardsTab
                    value={data.skill_awards}
                    onChange={(entries) => setData('skill_awards', entries)}
                    skills={skills}
                    errors={errors as Record<string, string>}
                />
            ),
        },
        {
            id: 'regressions',
            label: 'Regressions',
            content: (
                <RegressionsTab
                    hintThreshold={data.hint_penalty_threshold}
                    retryThreshold={data.retry_penalty_threshold}
                    scoreRegression={data.score_regression}
                    skillRegressions={data.skill_regressions}
                    onChangeField={(field, value) => setData(field, value)}
                    onChangeSkillRegressions={(entries) =>
                        setData('skill_regressions', entries)
                    }
                    skills={skills}
                    errors={errors as Record<string, string>}
                />
            ),
        },
        {
            id: 'hints',
            label: 'Hints',
            content: (
                <StringListEditor
                    value={data.hints}
                    onChange={(hints) => setData('hints', hints)}
                    addLabel="Add hint"
                    placeholder="Hint text"
                />
            ),
        },
        {
            id: 'sensory',
            label: 'Sensory',
            content: (
                <KeyValueRepeater
                    value={data.sensory_characteristics}
                    onChange={(entries) =>
                        setData('sensory_characteristics', entries)
                    }
                    addLabel="Add characteristic"
                />
            ),
        },
        {
            id: 'gameplay',
            label: 'Gameplay',
            content: (
                <KeyValueRepeater
                    value={data.gameplay}
                    onChange={(entries) => setData('gameplay', entries)}
                    addLabel="Add property"
                />
            ),
        },
        {
            id: 'objectives',
            label: 'Learning Objectives',
            content: (
                <StringListEditor
                    value={data.learning_objectives}
                    onChange={(objectives) =>
                        setData('learning_objectives', objectives)
                    }
                    addLabel="Add objective"
                    placeholder="Objective"
                />
            ),
        },
    );

    return (
        <>
            <Head title={editing ? `Edit ${game.name}` : 'New game'} />

            <div className="mb-4">
                <h1 className="text-xl font-bold">
                    {editing ? `Edit ${game.name}` : 'New game'}
                </h1>
                <p className="text-sm text-muted-foreground">
                    All updates are instant — no page reloads between edits.
                </p>
            </div>

            {missingCount > 0 && (
                <Alert variant="destructive" className="mb-4">
                    <AlertTriangle className="size-4" />
                    <AlertTitle>Validation failed</AlertTitle>
                    <AlertDescription>
                        {missingCount} field{missingCount === 1 ? '' : 's'} need
                        attention — check the highlighted inputs across the
                        tabs.
                    </AlertDescription>
                </Alert>
            )}

            <form onSubmit={submit} className="space-y-6">
                <FormTabs tabs={tabs} />

                <div className="sticky bottom-0 flex items-center gap-2 border-t border-input bg-background/95 py-3 backdrop-blur">
                    <Button type="submit" disabled={processing}>
                        {processing
                            ? 'Saving…'
                            : editing
                              ? 'Save game'
                              : 'Create game'}
                    </Button>
                    <Button asChild variant="outline">
                        <Link href={gamesIndex.url()}>Cancel</Link>
                    </Button>
                </div>
            </form>
        </>
    );
}
