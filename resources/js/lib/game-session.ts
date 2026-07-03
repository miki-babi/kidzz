const STORAGE_KEY = 'lifeline:last-failed-game';

export interface LastFailedGame {
    routePath: string;
    name: string;
    failedAt: string;
}

export function markLastFailedGame(routePath: string, name: string): void {
    if (typeof window === 'undefined') {
        return;
    }

    const payload: LastFailedGame = {
        routePath,
        name,
        failedAt: new Date().toISOString(),
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function getLastFailedGame(): LastFailedGame | null {
    if (typeof window === 'undefined') {
        return null;
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
        return null;
    }

    try {
        return JSON.parse(raw) as LastFailedGame;
    } catch {
        return null;
    }
}

export function clearLastFailedGame(): void {
    if (typeof window === 'undefined') {
        return;
    }

    window.localStorage.removeItem(STORAGE_KEY);
}
