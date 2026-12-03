import type { FormDataErrors } from '@inertiajs/core';

/**
 * Shared helpers for the game form's nested data.
 */

export type Keyed<T> = T & { _key: string };

/**
 * Resolve a dot-notated Laravel validation error key
 * (e.g. `matching_config.rounds.0.choices.1.key`) from the flat
 * inertia errors object.
 */
export function errorAt(
    errors: Record<string, string> | FormDataErrors<never>,
    path: string,
): string | undefined {
    return (errors as Record<string, string>)[path];
}

export type SkillOption = {
    id: number;
    name: string;
    slug: string;
    max_score: number;
};

export type EngineOption = {
    value: string;
    label: string;
};
