/**
 * Emotions shell visual layout — tweak THIS file.
 *
 * EmotionsGameShell + EmotionsPlay read these values.
 * Prefer changing numbers/colors here over hunting through component classNames.
 */
export const emotionsShellLayout = {
    /* Playfield */
    background: '#7C6BC4',

    /* Pause button (top-left) */
    pause: {
        top: 16,
        left: 16,
        size: 52,
        background: '#5B4FA0',
        iconSize: 24,
    },

    /* Hint button (top-right) */
    hint: {
        top: 16,
        right: 16,
        size: 52,
    },

    /* Stage padding around face grid */
    stage: {
        paddingTop: 24,
        paddingBottom: 72,
        paddingX: 24,
    },

    /* Face grid tokens */
    face: {
        gap: 16,
        maxWidth: 1100,
        ringWidth: 4,
        selectedBorder: '#FFC800',
        selectedBackground: '#FFF8D6',
        idleBorder: 'transparent',
        idleBackground: 'transparent',
        correctBorder: '#58CC02',
        correctBackground: 'transparent',
        wrongBorder: '#FF4B4B',
        wrongBackground: 'transparent',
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

export type EmotionsShellLayout = typeof emotionsShellLayout;
