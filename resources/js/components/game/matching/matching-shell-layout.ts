/**
 * Matching shell visual layout — tweak THIS file.
 *
 * MatchingGameShell + MatchingRound read these values.
 * Prefer changing numbers/colors here over hunting through component classNames.
 */
export const matchingShellLayout = {
    /* Playfield */
    background: '#5BA8E0',

    /* Pause button (top-left) */
    pause: {
        top: 16,
        left: 16,
        size: 52,
        background: '#3B82C4',
        iconSize: 24,
    },

    /* Hint button (top-right) — used by MatchPairs chrome */
    hint: {
        top: 16,
        right: 16,
        size: 52,
    },

    /* Stage padding around arena + rail */
    stage: {
        paddingTop: 24,
        paddingBottom: 72,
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
        gap: 20,
        paddingX: 12,
        /** Vertical divider between arena and rail. */
        showDivider: false,
        dividerWidth: 2,
        dividerColor: 'rgba(255, 255, 255, 0.55)',
        dividerStyle: 'solid' as 'solid' | 'dashed',
    },

    /* Choice tokens in the rail */
    choice: {
        tokenSize: 'min(18vw, 140px)',
        ringWidth: 3,
        ringColor: 'rgba(255, 255, 255, 0.2)',
        ringStyle: 'dashed' as const,
        hoverScale: 1.08,
    },

    /* Floating drag ghost */
    overlay: {
        tokenSize: 'min(38vw, 240px)',
    },

    /* Progress bar (bottom) */
    progress: {
        bottom: 24,
        left: 20,
        right: 20,
        height: 14,
        trackColor: 'rgba(255, 255, 255, 0.35)',
        fillColor: '#58CC02',
    },
} as const;

export type MatchingShellLayout = typeof matchingShellLayout;
