import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useOptionalGamePlay } from '@/components/game/game-play-context';
import type { LocalizedAudio } from '@/components/game/game-play-context';
import { playAudioUrl, speak } from '@/lib/feedback';
import {
    hasLocalizedAudio,
    pickLocalizedAudio,
} from '@/lib/localized-audio';

export function useGameVoice() {
    const game = useOptionalGamePlay();
    const { i18n } = useTranslation();
    const voice = game?.voice ?? null;
    const language = i18n.language;

    const resolveClip = useCallback(
        (clip: LocalizedAudio | string | null | undefined): string | null =>
            pickLocalizedAudio(clip, language),
        [language],
    );

    const prompt = useCallback(
        (key: string, fallbackText: string) => {
            const url = resolveClip(voice?.prompts[key]);

            // Keyed clip only — do not also play instruction.
            if (url) {
                playAudioUrl(url);

                return;
            }

            speak(fallbackText);
        },
        [voice, resolveClip],
    );

    const instruction = useCallback(
        (fallbackText: string) => {
            const url = resolveClip(voice?.instruction);

            if (url) {
                playAudioUrl(url);

                return;
            }

            speak(fallbackText);
        },
        [voice, resolveClip],
    );

    const success = useCallback(
        (fallbackText = 'Great job!') => {
            const url = resolveClip(voice?.success);

            if (url) {
                playAudioUrl(url);

                return;
            }

            speak(fallbackText);
        },
        [voice, resolveClip],
    );

    /** Prefer keyed clip; only if missing, use instruction (never both). */
    const promptOrInstruction = useCallback(
        (key: string, fallbackText: string) => {
            if (hasLocalizedAudio(voice?.prompts[key])) {
                prompt(key, fallbackText);

                return;
            }

            instruction(fallbackText);
        },
        [voice, prompt, instruction],
    );

    return {
        prompt,
        promptOrInstruction,
        instruction,
        success,
        voice,
        language,
        resolveClip,
    };
}
