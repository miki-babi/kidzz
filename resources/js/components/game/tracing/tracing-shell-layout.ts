/**
 * Tracing shell visual layout — tweak THIS file.
 *
 * TracingGameShell + TraceLetters read these values.
 * Shell background comes from the shared `kid-game-shell-bg` CSS utility.
 * Prefer changing numbers/colors here over hunting through component classNames.
 */
export const tracingShellLayout = {
    /* Stage padding around canvas (top chrome cleared in shell) */
    stage: {
        paddingBottom: 80,
        paddingX: 16,
    },

    /* Instruction + glyph label */
    instruction: {
        color: '#1E3A5F',
    },

    /* Trace canvas frame */
    canvas: {
        maxWidth: '28rem',
        background: '#FFFFFF',
        shadow: '0 8px 0 rgba(0,0,0,0.08)',
        ringWidth: 4,
        ringColor: 'rgba(255, 255, 255, 0.8)',
        borderRadius: '1.5rem',
    },

    /* Progress bar (bottom) — width stretches middle only; caps stay round */
    progress: {
        bottom: 16,
        height: 40,
        width: 520,
    },

    /* Pause overlay scrim */
    pauseOverlay: {
        background: 'rgba(30, 58, 95, 0.7)',
        titleColor: '#1E3A5F',
    },
} as const;

export type TracingShellLayout = typeof tracingShellLayout;
