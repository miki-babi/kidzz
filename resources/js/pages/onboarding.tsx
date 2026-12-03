import { Head, router } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import CompleteScreen from '@/components/onboarding/complete-screen';
import StepScreen from '@/components/onboarding/step-screen';
import WelcomeScreen from '@/components/onboarding/welcome-screen';
import LanguageSwitcher from '@/components/language-switcher';
import { Spinner } from '@/components/ui/spinner';
import {
    translateGenderAware,
    type ChildGender,
    type GenderQuestion,
} from '@/lib/onboarding-gender';
import { store } from '@/routes/onboarding';
import type {
    OnboardingAnswers,
    OnboardingQuestion,
    OnboardingStep,
} from '@/types/onboarding';

interface OnboardingProps {
    steps: OnboardingStep[];
    childNameQuestionId: number | null;
    genderQuestion: GenderQuestion | null;
}

function buildSubmissionPayload(
    answers: OnboardingAnswers,
    childName: string,
    childNameQuestionId: number | null,
    childGender: ChildGender | null,
    genderQuestion: GenderQuestion | null,
) {
    const payload = Object.entries(answers).map(([questionId, answer]) => {
        const item: {
            question_id: number;
            choice_id?: number;
            choice_ids?: number[];
            value?: string;
        } = {
            question_id: Number(questionId),
        };

        if (answer.choiceId !== undefined) {
            item.choice_id = answer.choiceId;
        }

        if (answer.choiceIds !== undefined) {
            item.choice_ids = answer.choiceIds;
        }

        if (answer.value !== undefined) {
            item.value = answer.value;
        }

        return item;
    });

    const trimmedName = childName.trim();

    if (childNameQuestionId !== null && trimmedName !== '') {
        const existingIndex = payload.findIndex(
            (item) => item.question_id === childNameQuestionId,
        );

        if (existingIndex >= 0) {
            payload[existingIndex].value = trimmedName;
        } else {
            payload.push({
                question_id: childNameQuestionId,
                value: trimmedName,
            });
        }
    }

    if (genderQuestion !== null && childGender !== null) {
        const genderChoice = genderQuestion.choices.find(
            (choice) => choice.value === childGender,
        );

        if (genderChoice !== undefined) {
            const existingIndex = payload.findIndex(
                (item) => item.question_id === genderQuestion.id,
            );

            if (existingIndex >= 0) {
                payload[existingIndex].choice_id = genderChoice.id;
            } else {
                payload.push({
                    question_id: genderQuestion.id,
                    choice_id: genderChoice.id,
                });
            }
        }
    }

    return payload;
}

const STEP_TRANSITION_MS = 600;

const STEP_INTRO_KEYS: Record<number, string> = {
    1: 'onboarding_step_intro_1',
    2: 'onboarding_step_intro_2',
    3: 'onboarding_step_intro_3',
    4: 'onboarding_step_intro_4',
};

function choiceValueForQuestion(
    question: OnboardingQuestion | undefined,
    answer: OnboardingAnswers[number] | undefined,
): string | undefined {
    if (question === undefined || answer?.choiceId === undefined) {
        return undefined;
    }

    return question.choices.find((choice) => choice.id === answer.choiceId)
        ?.value;
}

function isQuestionHidden(
    question: OnboardingQuestion,
    answers: OnboardingAnswers,
    questionsByProfileKey: Map<string, OnboardingQuestion>,
): boolean {
    const rule = question.visibilityRule;

    if (rule === null) {
        return false;
    }

    const dependency = questionsByProfileKey.get(rule.depends_on_profile_key);
    const dependencyValue = choiceValueForQuestion(
        dependency,
        dependency === undefined ? undefined : answers[dependency.id],
    );

    return (
        dependencyValue !== undefined &&
        rule.hide_when_choice_values.includes(dependencyValue)
    );
}

export default function Onboarding({
    steps,
    childNameQuestionId,
    genderQuestion,
}: OnboardingProps) {
    const [currentScreen, setCurrentScreen] = useState(1);
    const [childName, setChildName] = useState('');
    const [childGender, setChildGender] = useState<ChildGender | null>(null);
    const [answers, setAnswers] = useState<OnboardingAnswers>({});
    const [processing, setProcessing] = useState(false);
    const [transitioning, setTransitioning] = useState(false);
    const transitionTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
    const mainRef = useRef<HTMLElement>(null);
    const { t, i18n } = useTranslation();

    useEffect(() => {
        return () => {
            if (transitionTimeoutRef.current) {
                clearTimeout(transitionTimeoutRef.current);
            }
        };
    }, []);

    useEffect(() => {
        mainRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    }, [currentScreen]);

    const sortedSteps = useMemo(
        () => [...steps].sort((a, b) => a.stepId - b.stepId),
        [steps],
    );

    const allQuestions = useMemo(
        () => sortedSteps.flatMap((step) => step.questions),
        [sortedSteps],
    );

    const questionsByProfileKey = useMemo(() => {
        const questions = new Map<string, OnboardingQuestion>();

        allQuestions.forEach((question) => {
            if (question.profileKey !== null) {
                questions.set(question.profileKey, question);
            }
        });

        return questions;
    }, [allQuestions]);

    const visibleSteps = useMemo(
        () =>
            sortedSteps
                .map((step) => ({
                    ...step,
                    questions: step.questions.filter(
                        (question) =>
                            !isQuestionHidden(
                                question,
                                answers,
                                questionsByProfileKey,
                            ),
                    ),
                }))
                .filter((step) => step.questions.length > 0),
        [answers, questionsByProfileKey, sortedSteps],
    );

    const hiddenQuestionIds = useMemo(
        () =>
            allQuestions
                .filter((question) =>
                    isQuestionHidden(question, answers, questionsByProfileKey),
                )
                .map((question) => question.id),
        [allQuestions, answers, questionsByProfileKey],
    );

    const totalScreens = visibleSteps.length + 2;
    const progress = (currentScreen / totalScreens) * 100;
    const isStepScreen =
        currentScreen > 1 && currentScreen < totalScreens;
    const currentStep = isStepScreen
        ? visibleSteps[currentScreen - 2]
        : undefined;

    useEffect(() => {
        if (currentScreen > totalScreens) {
            setCurrentScreen(totalScreens);
        }
    }, [currentScreen, totalScreens]);

    useEffect(() => {
        if (hiddenQuestionIds.length === 0) {
            return;
        }

        setAnswers((previous) => {
            const next = { ...previous };
            let changed = false;

            hiddenQuestionIds.forEach((questionId) => {
                if (next[questionId] !== undefined) {
                    delete next[questionId];
                    changed = true;
                }
            });

            return changed ? next : previous;
        });
    }, [hiddenQuestionIds]);

    const updateAnswer = (
        questionId: number,
        answer: OnboardingAnswers[number],
    ) => {
        setAnswers((previous) => ({
            ...previous,
            [questionId]: answer,
        }));
    };

    const canLeaveWelcome =
        childName.trim() !== '' && childGender !== null;

    const nextScreen = () => {
        if (transitioning || currentScreen >= totalScreens) {
            return;
        }

        if (currentScreen === 1 && !canLeaveWelcome) {
            return;
        }

        setTransitioning(true);

        transitionTimeoutRef.current = setTimeout(() => {
            setCurrentScreen((previous) => previous + 1);
            setTransitioning(false);
        }, STEP_TRANSITION_MS);
    };

    const prevScreen = () => {
        if (currentScreen > 1) {
            setCurrentScreen((previous) => previous - 1);
        }
    };

    const handleSubmit = () => {
        setProcessing(true);

        router.post(store.url(), {
            answers: buildSubmissionPayload(
                answers,
                childName,
                childNameQuestionId,
                childGender,
                genderQuestion,
            ),
        });
    };

    const renderScreen = () => {
        if (currentScreen === 1) {
            return (
                <WelcomeScreen
                    childName={childName}
                    childGender={childGender}
                    onChildNameChange={setChildName}
                    onChildGenderChange={setChildGender}
                    onNext={nextScreen}
                />
            );
        }

        if (currentScreen === totalScreens) {
            return (
                <CompleteScreen
                    childName={childName}
                    childGender={childGender}
                    onSubmit={handleSubmit}
                    processing={processing}
                />
            );
        }

        const step = visibleSteps[currentScreen - 2];

        if (!step) {
            return null;
        }

        return (
            <StepScreen
                step={step}
                answers={answers}
                childName={childName}
                onAnswerChange={updateAnswer}
                onNext={nextScreen}
                onPrev={prevScreen}
            />
        );
    };

    return (
        <>
            <Head title="Onboarding" />
            <div className="flex h-dvh flex-col bg-[#FDFDFC] dark:bg-zinc-950">
                {isStepScreen ? (
                    <header className="sticky top-0 z-20 shrink-0 border-b border-neutral-100 bg-[#FDFDFC]/95 px-4 pt-4 pb-3 backdrop-blur-sm sm:px-6 dark:border-zinc-800 dark:bg-zinc-950/95">
                        <div className="mx-auto flex w-full max-w-2xl items-start gap-4">
                            <div className="min-w-0 flex-1">
                                <div className="mb-2 flex items-center justify-between gap-3">
                                    <span className="text-sm font-medium text-neutral-600 dark:text-zinc-400">
                                        {t('onboarding_step_of', {
                                            current: currentScreen,
                                            total: totalScreens,
                                        })}
                                    </span>
                                    <span className="shrink-0 text-sm font-medium text-red-600 dark:text-red-400">
                                        {Math.round(progress)}%
                                    </span>
                                </div>
                                <div className="h-2 w-full rounded-full bg-neutral-200 dark:bg-zinc-700">
                                    <div
                                        className="h-2 rounded-full bg-red-600 transition-all duration-300 dark:bg-red-500"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                                {currentStep &&
                                    STEP_INTRO_KEYS[currentStep.stepId] &&
                                    childName.trim() !== '' && (
                                        <p className="mt-3 text-sm font-medium text-neutral-600 dark:text-zinc-400">
                                            {translateGenderAware(
                                                t,
                                                STEP_INTRO_KEYS[
                                                    currentStep!.stepId
                                                ],
                                                childGender,
                                                i18n.language,
                                                { name: childName.trim() },
                                            )}
                                        </p>
                                    )}
                            </div>
                            <LanguageSwitcher variant="light" className="shrink-0" />
                        </div>
                    </header>
                ) : (
                    <LanguageSwitcher className="absolute top-4 right-4 z-10" />
                )}

                <main
                    ref={mainRef}
                    className={`flex min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-4 sm:px-6 ${
                        isStepScreen
                            ? 'justify-start py-4 pb-6'
                            : 'items-center justify-center py-4'
                    }`}
                >
                    <div className="mx-auto w-full max-w-2xl min-w-0">
                        {transitioning ? (
                            <div
                                className="flex w-full flex-col items-center justify-center gap-4 py-10"
                                role="status"
                                aria-live="polite"
                            >
                                <Spinner className="size-10 text-red-600 dark:text-red-400" />
                                <p className="text-lg font-bold text-neutral-600 dark:text-zinc-400">
                                    {t('onboarding_loading_next')}
                                </p>
                            </div>
                        ) : (
                            renderScreen()
                        )}
                    </div>
                </main>
            </div>
        </>
    );
}
