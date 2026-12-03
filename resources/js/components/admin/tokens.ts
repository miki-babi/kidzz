import {
    BookOpen,
    Mic,
    Palette,
    PenLine,
    Puzzle,
    Smile,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/**
 * Admin design tokens — the single place where per-engine and per-status
 * visual identity is defined. Colors reference the CSS variables declared
 * in resources/css/app.css (`html.admin-scope`) so light/dark themes stay
 * in sync automatically.
 *
 * Spacing/radius/typography primitives come from the shadcn token chain
 * (--radius, --font-sans, ...) overridden by the admin scope.
 */

export type EngineMeta = {
    icon: LucideIcon;
    /** Tailwind classes for the small engine icon inside the outline chip. */
    iconClasses: string;
    /** Soft tinted tile used as the thumbnail fallback. */
    tileClasses: string;
};

const ENGINE_FALLBACK: EngineMeta = {
    icon: Puzzle,
    iconClasses: 'text-zinc-500 dark:text-zinc-400',
    tileClasses:
        'bg-gradient-to-br from-zinc-100 to-zinc-200 text-zinc-500 dark:from-zinc-800 dark:to-zinc-900 dark:text-zinc-400',
};

export const ENGINE_META: Record<string, EngineMeta> = {
    matching: {
        icon: Puzzle,
        iconClasses: 'text-blue-600 dark:text-blue-400',
        tileClasses:
            'bg-gradient-to-br from-blue-100 to-sky-200 text-blue-600 dark:from-blue-950 dark:to-sky-950 dark:text-blue-400',
    },
    emotions: {
        icon: Smile,
        iconClasses: 'text-rose-600 dark:text-rose-400',
        tileClasses:
            'bg-gradient-to-br from-rose-100 to-pink-200 text-rose-600 dark:from-rose-950 dark:to-pink-950 dark:text-rose-400',
    },
    shading: {
        icon: Palette,
        iconClasses: 'text-violet-600 dark:text-violet-400',
        tileClasses:
            'bg-gradient-to-br from-violet-100 to-purple-200 text-violet-600 dark:from-violet-950 dark:to-purple-950 dark:text-violet-400',
    },
    tracing: {
        icon: PenLine,
        iconClasses: 'text-amber-600 dark:text-amber-400',
        tileClasses:
            'bg-gradient-to-br from-amber-100 to-yellow-200 text-amber-600 dark:from-amber-950 dark:to-yellow-950 dark:text-amber-400',
    },
    story: {
        icon: BookOpen,
        iconClasses: 'text-emerald-600 dark:text-emerald-400',
        tileClasses:
            'bg-gradient-to-br from-emerald-100 to-teal-200 text-emerald-600 dark:from-emerald-950 dark:to-teal-950 dark:text-emerald-400',
    },
    speech: {
        icon: Mic,
        iconClasses: 'text-orange-600 dark:text-orange-400',
        tileClasses:
            'bg-gradient-to-br from-orange-100 to-amber-200 text-orange-600 dark:from-orange-950 dark:to-amber-950 dark:text-orange-400',
    },
};

export function engineMeta(engine: string | null): EngineMeta {
    if (!engine) {
        return ENGINE_FALLBACK;
    }

    return ENGINE_META[engine] ?? ENGINE_FALLBACK;
}

export type StatusMeta = {
    /** Dot color — references the semantic CSS variables. */
    dotClasses: string;
    /** Soft pill background + text. */
    badgeClasses: string;
};

export const STATUS_META: Record<string, StatusMeta> = {
    active: {
        dotClasses: 'bg-[var(--admin-status-active)]',
        badgeClasses:
            'bg-[var(--admin-status-active-soft)] text-[var(--admin-status-active)]',
    },
    draft: {
        dotClasses: 'bg-[var(--admin-status-draft)]',
        badgeClasses:
            'bg-[var(--admin-status-draft-soft)] text-[var(--admin-status-draft)]',
    },
    inactive: {
        dotClasses: 'bg-[var(--admin-status-inactive)]',
        badgeClasses:
            'bg-[var(--admin-status-inactive-soft)] text-[var(--admin-status-inactive)]',
    },
};

export function statusMeta(status: string | null): StatusMeta {
    return (
        STATUS_META[status ?? ''] ?? {
            dotClasses: 'bg-zinc-400',
            badgeClasses: 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800',
        }
    );
}
