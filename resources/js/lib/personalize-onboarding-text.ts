/**
 * Replace generic "your child" phrasing with the child's name in onboarding copy.
 */
export function personalizeOnboardingText(
    text: string,
    childName: string | null | undefined,
): string {
    const trimmedName = childName?.trim();

    if (! trimmedName) {
        return text;
    }

    return text
        .replace(/\byour child's\b/gi, `${trimmedName}'s`)
        .replace(/\byour child\b/gi, trimmedName);
}
