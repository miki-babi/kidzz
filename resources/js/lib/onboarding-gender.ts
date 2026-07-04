export type ChildGender = 'male' | 'female';

export interface GenderChoice {
    id: number;
    value: ChildGender;
}

export interface GenderQuestion {
    id: number;
    choices: GenderChoice[];
}

/**
 * Use gender-specific translation keys for Amharic grammar; fall back to the base key.
 */
export function genderAwareTranslationKey(
    baseKey: string,
    gender: ChildGender | null,
    language: string,
): string {
    if (gender === null || ! language.startsWith('am')) {
        return baseKey;
    }

    return `${baseKey}_${gender}`;
}

/**
 * @param options Interpolation options passed to i18next.
 */
export function translateGenderAware(
    translate: (key: string, options?: Record<string, string>) => string,
    baseKey: string,
    gender: ChildGender | null,
    language: string,
    options?: Record<string, string>,
): string {
    const genderKey = genderAwareTranslationKey(baseKey, gender, language);

    if (genderKey === baseKey) {
        return translate(baseKey, options);
    }

    const genderTranslation = translate(genderKey, options);

    if (genderTranslation !== genderKey) {
        return genderTranslation;
    }

    return translate(baseKey, options);
}
