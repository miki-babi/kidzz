export async function persistHintUsed(routePath: string): Promise<void> {
    const csrfToken = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute('content');

    await fetch(`/games/${routePath}/hint-used`, {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken ?? '',
            'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'same-origin',
        body: JSON.stringify({}),
    });
}

function normalizeHint(entry: unknown): string | null {
    if (typeof entry === 'string') {
        const value = entry.trim();

        return value === '' ? null : value;
    }

    if (typeof entry === 'object' && entry !== null && 'hint' in entry) {
        const hint = (entry as { hint?: string }).hint;

        if (typeof hint === 'string') {
            const value = hint.trim();

            return value === '' ? null : value;
        }
    }

    return null;
}

export function resolveHintText(
    dbHints: unknown,
    fallbackHint: string,
): string {
    if (!Array.isArray(dbHints) || dbHints.length === 0) {
        return fallbackHint;
    }

    const normalizedHints = dbHints
        .map((hint, index) => {
            const value = normalizeHint(hint);

            if (value === null) {
                return null;
            }

            return `${index + 1}. ${value}`;
        })
        .filter((hint): hint is string => hint !== null);

    if (normalizedHints.length === 0) {
        return fallbackHint;
    }

    if (normalizedHints.length === 1) {
        return normalizedHints[0].replace(/^\d+\.\s/, '');
    }

    return normalizedHints.join('\n');
}
