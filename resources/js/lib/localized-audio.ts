export type VoiceLocale = 'en' | 'am';

export type LocalizedAudio = {
    en: string | null;
    am: string | null;
};

export function resolveVoiceLocale(language: string | undefined | null): VoiceLocale {
    if (! language) {
        return 'en';
    }

    return language.toLowerCase().startsWith('am') ? 'am' : 'en';
}

/** Prefer current UI language; fall back to the other language if missing. */
export function pickLocalizedAudio(
    clip: LocalizedAudio | string | null | undefined,
    language: string | undefined | null,
): string | null {
    if (! clip) {
        return null;
    }

    if (typeof clip === 'string') {
        return clip;
    }

    const locale = resolveVoiceLocale(language);
    const fallback = locale === 'am' ? 'en' : 'am';

    return clip[locale] ?? clip[fallback] ?? null;
}

export function hasLocalizedAudio(
    clip: LocalizedAudio | string | null | undefined,
): boolean {
    if (! clip) {
        return false;
    }

    if (typeof clip === 'string') {
        return clip !== '';
    }

    return Boolean(clip.en || clip.am);
}
