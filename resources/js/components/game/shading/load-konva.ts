async function importShadingGame() {
    await Promise.all([import('konva'), import('react-konva')]);

    return import('@/components/game/shading/ShadingGame');
}

let shadingGamePromise: ReturnType<typeof importShadingGame> | null = null;

/**
 * Keeps Konva and its DOM-dependent renderer out of the SSR module graph.
 */
export function loadKonvaGame(): ReturnType<typeof importShadingGame> {
    if (typeof window === 'undefined') {
        return Promise.reject(
            new Error('The shading canvas is only available in the browser.'),
        );
    }

    if (!shadingGamePromise) {
        shadingGamePromise = importShadingGame();
    }

    return shadingGamePromise;
}

export function preloadKonvaGame(): void {
    if (typeof window !== 'undefined') {
        void loadKonvaGame();
    }
}
