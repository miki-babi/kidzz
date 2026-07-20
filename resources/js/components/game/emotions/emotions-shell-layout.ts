/**
 * Emotions shell visual layout — tweak THIS file.
 *
 * EmotionsGameShell + EmotionsPlay read these values.
 * Shell background comes from the shared `kid-game-shell-bg` CSS utility.
 * Prefer changing numbers/colors here over hunting through component classNames.
 */
export const emotionsShellLayout = {
    /* Stage padding around face grid (top chrome cleared in shell) */
    stage: {
        paddingBottom: 80,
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

    /* Progress bar (bottom) — width stretches middle only; caps stay round */
    progress: {
        bottom: 16,
        height: 40,
        width: 520,
    },
} as const;

export type EmotionsShellLayout = typeof emotionsShellLayout;
