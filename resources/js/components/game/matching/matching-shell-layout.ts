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
        size: 'min(40vw, 240px)',
        tokenSize: 112,
        ringWidth: 12,
        ringColor: '#FFFFFF',
        /** Outer dashed guide ring around the source. */
        showGuideRing: false,
        guideRingWidth: 3,
        guideRingColor: 'rgba(255, 255, 255, 0.7)',
    },

    /* Right choice rail */
    rail: {
        widthPercent: 18,
        minWidth: 96,
        maxWidth: 152,
        gap: 28,
        paddingX: 16,
        /** Vertical divider between arena and rail. */
        showDivider: false,
        dividerWidth: 2,
        dividerColor: 'rgba(255, 255, 255, 0.55)',
        dividerStyle: 'solid' as 'solid' | 'dashed',
    },

    /* Choice tokens in the rail */
    choice: {
        tokenSize: 88,
        ringWidth: 8,
        ringColor: '#B8D9F5',
        hoverScale: 1.08,
    },

    /* Floating drag ghost */
    overlay: {
        tokenSize: 100,
    },

    /* Star progress (bottom-left) */
    stars: {
        bottom: 20,
        left: 20,
        gap: 10,
        fontSize: 28,
        filledColor: '#FACC15',
        emptyColor: 'rgba(255, 255, 255, 0.65)',
    },
} as const;

export type MatchingShellLayout = typeof matchingShellLayout;
