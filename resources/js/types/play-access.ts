export type PlayBlockedReason = 'outside_schedule' | 'daily_limit_reached';

export interface ScheduleWindow {
    start: string;
    end: string;
}

export interface PlayAccess {
    allowed: boolean;
    reason: PlayBlockedReason | null;
    remaining_seconds: number | null;
    used_seconds_today: number;
    daily_limit_minutes: number | null;
    schedule_enabled: boolean;
    daily_limit_enabled: boolean;
    schedule_windows: ScheduleWindow[];
    timezone: string;
}

export interface ParentalControlsFormData {
    schedule_enabled: boolean;
    schedule_windows: ScheduleWindow[];
    daily_limit_enabled: boolean;
    daily_limit_minutes: number;
    timezone: string;
}

export function playBlockedMessage(playAccess: PlayAccess): string {
    if (playAccess.allowed) {
        return '';
    }

    if (playAccess.reason === 'outside_schedule') {
        const windows = playAccess.schedule_windows ?? [];

        if (windows.length === 1) {
            return `Play time is from ${windows[0].start} to ${windows[0].end}. Ask a grown-up if you need more time.`;
        }

        if (windows.length > 1) {
            const ranges = windows
                .map((window) => `${window.start}–${window.end}`)
                .join(', ');

            return `Play time is ${ranges}. Ask a grown-up if you need more time.`;
        }

        return 'Play time is closed right now. Ask a grown-up if you need more time.';
    }

    if (playAccess.reason === 'daily_limit_reached') {
        const limit = playAccess.daily_limit_minutes;

        return limit
            ? `Today's ${limit}-minute play limit is used up. Come back tomorrow!`
            : "Today's play limit is used up. Come back tomorrow!";
    }

    return 'Play is paused by parental controls.';
}
