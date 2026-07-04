import { Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
    translateGenderAware,
    type ChildGender,
} from '@/lib/onboarding-gender';

interface WelcomeScreenProps {
    childName: string;
    childGender: ChildGender | null;
    onChildNameChange: (name: string) => void;
    onChildGenderChange: (gender: ChildGender) => void;
    onNext: () => void;
}

export default function WelcomeScreen({
    childName,
    childGender,
    onChildNameChange,
    onChildGenderChange,
    onNext,
}: WelcomeScreenProps) {
    const { t, i18n } = useTranslation();
    const trimmedName = childName.trim();
    const canContinue = trimmedName.length > 0 && childGender !== null;

    const subtitleKey = trimmedName
        ? translateGenderAware(
              t,
              'onboarding_welcome_subtitle_named',
              childGender,
              i18n.language,
              { name: trimmedName },
          )
        : t('onboarding_subtitle');

    return (
        <div className="w-full max-w-2xl text-center">
            <div className="rounded-3xl border border-neutral-100 bg-white p-6 shadow-xl sm:rounded-[40px] sm:p-8 md:p-10 dark:border-zinc-800 dark:bg-zinc-900">
                <h1 className="mb-3 text-3xl font-black text-neutral-900 sm:mb-4 sm:text-4xl md:text-5xl dark:text-white">
                    {trimmedName
                        ? t('lets_learn_about_named', { name: trimmedName })
                        : t('lets_learn_about_your_child')}
                </h1>

                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-red-600 dark:bg-red-500/10 dark:text-red-400">
                    <Clock className="size-4 shrink-0" aria-hidden />
                    {t('onboarding_time_estimate')}
                </div>

                <p className="mb-6 text-lg leading-relaxed text-neutral-500 sm:mb-8 sm:text-xl dark:text-zinc-400">
                    {trimmedName
                        ? subtitleKey
                        : t('onboarding_subtitle')}
                </p>

                <div className="mb-6 space-y-6 text-left">
                    <div>
                        <label
                            htmlFor="child-name"
                            className="mb-2 block text-sm font-bold text-neutral-700 dark:text-zinc-300"
                        >
                            {t('child_name_label')}
                        </label>
                        <input
                            id="child-name"
                            type="text"
                            value={childName}
                            onChange={(event) =>
                                onChildNameChange(event.target.value)
                            }
                            placeholder={t('child_name_placeholder')}
                            className="w-full rounded-2xl border-2 border-neutral-200 bg-white px-6 py-4 text-lg font-bold text-neutral-900 placeholder-neutral-400 transition-colors focus:border-red-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:placeholder-zinc-500 dark:focus:border-red-500"
                        />
                    </div>

                    <fieldset>
                        <legend className="mb-3 block text-sm font-bold text-neutral-700 dark:text-zinc-300">
                            {t('gender_label')}
                        </legend>
                        <div className="grid grid-cols-2 gap-3">
                            {(['male', 'female'] as const).map((gender) => (
                                <button
                                    key={gender}
                                    type="button"
                                    aria-pressed={childGender === gender}
                                    onClick={() => onChildGenderChange(gender)}
                                    className={`rounded-2xl border-2 px-4 py-4 text-base font-bold transition-all sm:text-lg ${
                                        childGender === gender
                                            ? 'border-red-600 bg-red-50 text-red-600 dark:border-red-500 dark:bg-red-500/10 dark:text-red-400'
                                            : 'border-neutral-200 text-neutral-700 hover:border-neutral-300 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-600'
                                    }`}
                                >
                                    {t(
                                        gender === 'male'
                                            ? 'gender_male'
                                            : 'gender_female',
                                    )}
                                </button>
                            ))}
                        </div>
                    </fieldset>
                </div>

                <button
                    type="button"
                    onClick={onNext}
                    disabled={!canContinue}
                    className="rounded-full bg-red-600 px-12 py-4 text-lg font-black text-white shadow-lg shadow-red-100 transition-colors hover:bg-red-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-red-600 dark:shadow-red-900/30 dark:hover:bg-red-700"
                >
                    {t('get_started')}
                </button>
            </div>
        </div>
    );
}
