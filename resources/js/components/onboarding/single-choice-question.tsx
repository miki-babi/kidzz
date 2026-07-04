import { useTranslation } from 'react-i18next';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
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
    const { t } = useTranslation();
    const placeholder =
        question.placeholder ?? t('onboarding_select_option');

    return (
        <div className="min-w-0 space-y-3">
            <label
                htmlFor={`question-${question.id}`}
                className="block font-bold break-words text-neutral-700 dark:text-zinc-300"
            >
                {question.question}
            </label>
            <Select
                value={value !== undefined ? String(value) : undefined}
                onValueChange={(choiceId) => onChange(Number(choiceId))}
            >
                <SelectTrigger
                    id={`question-${question.id}`}
                    className="h-auto min-h-12 w-full min-w-0 items-start gap-3 overflow-hidden rounded-2xl border-2 border-neutral-200 bg-white px-4 py-3 text-left text-base font-bold whitespace-normal text-neutral-900 shadow-none focus-visible:border-red-600 focus-visible:ring-red-600/20 data-[placeholder]:text-neutral-400 data-[size=default]:h-auto dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus-visible:border-red-500 dark:data-[placeholder]:text-zinc-500 [&_[data-slot=select-value]]:block [&_[data-slot=select-value]]:min-w-0 [&_[data-slot=select-value]]:flex-1 [&_[data-slot=select-value]]:overflow-hidden [&_[data-slot=select-value]]:text-left [&_[data-slot=select-value]]:break-words [&_[data-slot=select-value]]:whitespace-normal [&_[data-slot=select-value]]:line-clamp-none [&_svg]:mt-1 [&_svg]:shrink-0"
                >
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent align="start" className="rounded-xl">
                    {question.choices.map((choice) => (
                        <SelectItem
                            key={choice.id}
                            value={String(choice.id)}
                            className="py-3 text-base font-bold"
                        >
                            {choice.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
