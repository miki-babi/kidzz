import type { OnboardingQuestion } from '@/types/onboarding';

interface SingleChoiceQuestionProps {
    question: OnboardingQuestion;
    value?: number;
    onChange: (choiceId: number) => void;
}

export default function SingleChoiceQuestion({
    question,
    value,
    onChange,
}: SingleChoiceQuestionProps) {
    return (
        <fieldset className="min-w-0 space-y-3">
            <legend className="mb-3 block w-full font-bold break-words text-neutral-700 dark:text-zinc-300">
                {question.question}
            </legend>
            <div className="space-y-2">
                {question.choices.map((choice) => {
                    const isSelected = value === choice.id;

                    return (
                        <button
                            key={choice.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => onChange(choice.id)}
                            className={`w-full rounded-2xl border-2 px-4 py-3.5 text-left text-base leading-snug font-bold break-words transition-all sm:px-5 sm:py-4 sm:text-lg ${
                                isSelected
                                    ? 'border-red-600 bg-red-50 text-red-600 dark:border-red-500 dark:bg-red-500/10 dark:text-red-400'
                                    : 'border-neutral-200 text-neutral-700 hover:border-neutral-300 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-600'
                            }`}
                        >
                            {choice.label}
                        </button>
                    );
                })}
            </div>
        </fieldset>
    );
}
