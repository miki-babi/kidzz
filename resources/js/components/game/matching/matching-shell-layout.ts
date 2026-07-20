/**
 * Matching shell visual layout — tweak THIS file.
 *
 * MatchingGameShell + MatchingRound read these values.
 * Shell background comes from the shared `kid-game-shell-bg` CSS utility.
 * Prefer changing numbers/colors here over hunting through component classNames.
 */
export const matchingShellLayout = {
    /* Stage padding around arena + rail (top chrome cleared in shell) */
    stage: {
        paddingBottom: 80,
    },

    /* Center drag source */
    source: {
        size: 'min(48vw, 300px)',
        tokenSize: 'min(42vw, 260px)',
        ringWidth: 0,
        ringColor: 'transparent',
        ringStyle: 'dashed' as const,
        /** Outer dashed guide ring around the source. */
        showGuideRing: false,
        guideRingWidth: 3,
        guideRingColor: 'rgba(255, 255, 255, 0.15)',
    },

    /* Right choice rail */
    rail: {
        widthPercent: 22,
        minWidth: 120,
        maxWidth: 200,
        gap: 12,
        paddingX: 12,
        /** Vertical divider between arena and rail. */
        showDivider: false,
        dividerWidth: 2,
        dividerColor: 'rgba(255, 255, 255, 0.55)',
        dividerStyle: 'solid' as 'solid' | 'dashed',
    },

    /* Choice tokens in the rail */
    choice: {
        tokenSize: 'min(14vw, 16dvh, 110px)',
        ringWidth: 3,
        ringColor: 'rgba(255, 255, 255, 0.2)',
        ringStyle: 'dashed' as const,
        hoverScale: 1.08,
    },

    /* Floating drag ghost */
    overlay: {
        tokenSize: 'min(38vw, 240px)',
    },

    /* Progress bar (bottom) — width stretches middle only; caps stay round */
    progress: {
        bottom: 16,
        height: 40,
        width: 520,
    },
} as const;

export type MatchingShellLayout = typeof matchingShellLayout;
