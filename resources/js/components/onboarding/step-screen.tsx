import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import MultiChoiceQuestion from '@/components/onboarding/multi-choice-question';
import SingleChoiceQuestion from '@/components/onboarding/single-choice-question';
import TextQuestion from '@/components/onboarding/text-question';
import type {
    OnboardingAnswers,
    OnboardingQuestion,
    OnboardingStep,
} from '@/types/onboarding';

interface StepScreenProps {
    step: OnboardingStep;
    answers: OnboardingAnswers;
    childName: string;
    onAnswerChange: (questionId: number, answer: OnboardingAnswers[number]) => void;
    onNext: () => void;
    onPrev: () => void;
}

function renderQuestion(
    question: OnboardingQuestion,
    answers: OnboardingAnswers,
    childName: string,
    onAnswerChange: StepScreenProps['onAnswerChange'],
) {
    const answer = answers[question.id];

    switch (question.type) {
        case 'single_choice':
            return (
                <SingleChoiceQuestion
                    key={question.id}
                    question={question}
                    value={answer?.choiceId}
                    childName={childName}
                    onChange={(choiceId) =>
                        onAnswerChange(question.id, { choiceId })
                    }
                />
            );
        case 'multi_choice':
            return (
                <MultiChoiceQuestion
                    key={question.id}
                    question={question}
                    value={answer?.choiceIds}
                    childName={childName}
                    onChange={(choiceIds) =>
                        onAnswerChange(question.id, { choiceIds })
                    }
                />
            );
        case 'text':
        case 'number':
            return (
                <TextQuestion
                    key={question.id}
                    question={question}
                    value={answer?.value}
                    childName={childName}
                    onChange={(value) =>
                        onAnswerChange(question.id, { value })
                    }
                />
            );
        default:
            return null;
    }
}

function isQuestionAnswered(
    question: OnboardingQuestion,
    answer?: OnboardingAnswers[number],
): boolean {
    if (!question.isRequired) {
        return true;
    }

    switch (question.type) {
        case 'single_choice':
            return answer?.choiceId !== undefined;
        case 'multi_choice':
            return (answer?.choiceIds?.length ?? 0) > 0;
        case 'text':
        case 'number':
            return Boolean(answer?.value?.trim());
        default:
            return false;
    }
}

export default function StepScreen({
    step,
    answers,
    childName,
    onAnswerChange,
    onNext,
    onPrev,
}: StepScreenProps) {
    const { t } = useTranslation();

    const visibleQuestions = step.questions.filter(
        (question) =>
            question.profileKey !== 'child_name' &&
            question.profileKey !== 'gender',
    );
    const screenTitle = visibleQuestions[0]?.title;
    const screenDomain = visibleQuestions[0]?.domain;

    useEffect(() => {
        visibleQuestions.forEach((question) => {
            if (
                question.type === 'single_choice' &&
                question.defaultChoiceId !== null &&
                answers[question.id]?.choiceId === undefined
            ) {
                onAnswerChange(question.id, {
                    choiceId: question.defaultChoiceId,
                });
            }
        });
    }, [step.stepId]);

    const canContinue = visibleQuestions.every((question) =>
        isQuestionAnswered(question, answers[question.id]),
    );

    return (
        <div className="w-full min-w-0">
            <div className="min-w-0 space-y-8">
                {(screenTitle != null || screenDomain != null) && (
                    <div className="space-y-2">
                        {screenDomain != null && (
                            <p className="text-sm font-bold tracking-wide text-red-600 uppercase dark:text-red-400">
                                {screenDomain}
                            </p>
                        )}
                        {screenTitle != null && (
                            <h1 className="text-2xl font-black text-neutral-900 sm:text-3xl dark:text-white">
                                {screenTitle}
                            </h1>
                        )}
                    </div>
                )}
                {visibleQuestions.map((question) =>
                    renderQuestion(
                        question,
                        answers,
                        childName,
                        onAnswerChange,
                    ),
                )}
            </div>

            <div className="mt-8 flex items-center justify-between gap-4 sm:mt-10">
                <button
                    type="button"
                    onClick={onPrev}
                    className="rounded-full px-6 py-3 font-bold text-neutral-600 transition-colors hover:bg-neutral-100 sm:px-8 dark:text-zinc-400 dark:hover:bg-zinc-800"
                >
                    {t('back')}
                </button>
                <button
                    type="button"
                    onClick={onNext}
                    disabled={!canContinue}
                    className="rounded-full bg-red-600 px-8 py-3 font-black text-white shadow-lg shadow-red-100 transition-colors hover:bg-red-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-red-600 dark:shadow-red-900/30 dark:hover:bg-red-700"
                >
                    {t('next')}
                </button>
            </div>
        </div>
    );
}
