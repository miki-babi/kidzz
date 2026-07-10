import { useEffect, useState } from 'react';

type OrientationLock = 'landscape' | 'any';

function canLockOrientation(): boolean {
    return (
        typeof screen !== 'undefined' &&
        typeof screen.orientation?.lock === 'function'
    );
}

async function lockLandscape(): Promise<void> {
    if (!canLockOrientation()) {
        return;
    }

    try {
        await screen.orientation.lock('landscape');
    } catch {
        // Browsers often reject lock outside fullscreen / installed PWA.
    }
}

function unlockOrientation(): void {
    if (
        typeof screen === 'undefined' ||
        typeof screen.orientation?.unlock !== 'function'
    ) {
        return;
    }

    try {
        screen.orientation.unlock();
    } catch {
        // Ignore unlock failures.
    }
}

/**
 * Soft-forces landscape on kid screens: tries the Screen Orientation API
 * and reports whether the device is currently in portrait (for the overlay).
 */
export function useKidOrientation(
    mode: OrientationLock = 'landscape',
): { isPortrait: boolean } {
    const [isPortrait, setIsPortrait] = useState(() => {
        if (typeof window === 'undefined' || !window.matchMedia) {
            return false;
        }

        return window.matchMedia('(orientation: portrait)').matches;
    });

    useEffect(() => {
        if (mode === 'landscape') {
            void lockLandscape();
        } else {
            unlockOrientation();
        }

        const media = window.matchMedia('(orientation: portrait)');
        const update = (): void => {
            setIsPortrait(media.matches);
        };

        update();
        media.addEventListener('change', update);

        return () => {
            media.removeEventListener('change', update);
            unlockOrientation();
        };
    }, [mode]);

    return { isPortrait };
}
