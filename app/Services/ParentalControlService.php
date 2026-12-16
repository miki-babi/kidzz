<?php

namespace App\Services;

use App\Models\GameHistory;
use App\Models\ParentalControl;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;

class ParentalControlService
{
    public const REASON_OUTSIDE_SCHEDULE = 'outside_schedule';

    public const REASON_DAILY_LIMIT_REACHED = 'daily_limit_reached';

    public const DEFAULT_SCHEDULE_WINDOWS = [
        ['start' => '16:00', 'end' => '19:00'],
    ];

    /**
     * @return array{
     *     allowed: bool,
     *     reason: ?string,
     *     remaining_seconds: ?int,
     *     used_seconds_today: int,
     *     daily_limit_minutes: ?int,
     *     schedule_enabled: bool,
     *     daily_limit_enabled: bool,
     *     schedule_windows: list<array{start: string, end: string}>,
     *     timezone: string
     * }
     */
    public function statusFor(User $user, ?CarbonInterface $now = null): array
    {
        $controls = $user->parentalControl;
        $timezone = $controls?->timezone ?: 'Africa/Addis_Ababa';
        $localNow = Carbon::instance($now ?? now())->timezone($timezone);

        $usedSecondsToday = $this->usedSecondsToday($user, $localNow);

        if ($controls === null) {
            return $this->allowedPayload(
                usedSecondsToday: $usedSecondsToday,
                timezone: $timezone,
            );
        }

        $dailyLimitMinutes = $controls->daily_limit_enabled
            ? $controls->daily_limit_minutes
            : null;

        $remainingSeconds = null;

        if ($controls->daily_limit_enabled && $dailyLimitMinutes !== null) {
            $remainingSeconds = max(0, ($dailyLimitMinutes * 60) - $usedSecondsToday);
        }

        $scheduleWindows = $controls->normalizedScheduleWindows();

        $base = [
            'allowed' => true,
            'reason' => null,
            'remaining_seconds' => $remainingSeconds,
            'used_seconds_today' => $usedSecondsToday,
            'daily_limit_minutes' => $dailyLimitMinutes,
            'schedule_enabled' => $controls->schedule_enabled,
            'daily_limit_enabled' => $controls->daily_limit_enabled,
            'schedule_windows' => $scheduleWindows,
            'timezone' => $timezone,
        ];

        if ($controls->schedule_enabled && ! $this->isWithinAnyWindow($scheduleWindows, $localNow)) {
            return [
                ...$base,
                'allowed' => false,
                'reason' => self::REASON_OUTSIDE_SCHEDULE,
            ];
        }

        if (
            $controls->daily_limit_enabled
            && $dailyLimitMinutes !== null
            && $usedSecondsToday >= ($dailyLimitMinutes * 60)
        ) {
            return [
                ...$base,
                'allowed' => false,
                'reason' => self::REASON_DAILY_LIMIT_REACHED,
                'remaining_seconds' => 0,
            ];
        }

        return $base;
    }

    public function isAllowed(User $user, ?CarbonInterface $now = null): bool
    {
        return $this->statusFor($user, $now)['allowed'];
    }

    public function defaultsFor(User $user): ParentalControl
    {
        return $user->parentalControl()->firstOrNew(
            ['user_id' => $user->id],
            [
                'schedule_enabled' => false,
                'schedule_windows' => self::DEFAULT_SCHEDULE_WINDOWS,
                'daily_limit_enabled' => false,
                'daily_limit_minutes' => 30,
                'timezone' => 'Africa/Addis_Ababa',
            ],
        );
    }

    /**
     * Shared controls payload used by the web Inertia edit page and the
     * mobile `/api/parents/controls` endpoints.
     *
     * @return array{
     *     controls: array{
     *         schedule_enabled: bool,
     *         schedule_windows: list<array{start: string, end: string}>,
     *         daily_limit_enabled: bool,
     *         daily_limit_minutes: int,
     *         timezone: string
     *     },
     *     play_access: array<string, mixed>,
     *     child_name: string|null
     * }
     */
    public function payloadFor(User $user): array
    {
        $controls = $this->defaultsFor($user);
        $status = $this->statusFor($user);
        $windows = $controls->normalizedScheduleWindows();

        if ($windows === []) {
            $windows = self::DEFAULT_SCHEDULE_WINDOWS;
        }

        return [
            'controls' => [
                'schedule_enabled' => $controls->schedule_enabled,
                'schedule_windows' => $windows,
                'daily_limit_enabled' => $controls->daily_limit_enabled,
                'daily_limit_minutes' => $controls->daily_limit_minutes ?? 30,
                'timezone' => $controls->timezone ?: 'Africa/Addis_Ababa',
                // Sync conflict-rule inputs: guests without a server row are
                // non-authoritative, and the device only accepts newer copies.
                'exists' => $controls->exists,
                'updated_at' => $controls->updated_at?->toIso8601String(),
            ],
            'play_access' => $status,
            'child_name' => $user->userProfile()->value('child_name'),
        ];
    }

    private function usedSecondsToday(User $user, CarbonInterface $localNow): int
    {
        $startOfDayUtc = Carbon::instance($localNow)->copy()->startOfDay()->timezone('UTC');
        $endOfDayUtc = Carbon::instance($localNow)->copy()->endOfDay()->timezone('UTC');

        return (int) GameHistory::query()
            ->where('user_id', $user->id)
            ->whereBetween('played_at', [$startOfDayUtc, $endOfDayUtc])
            ->sum('duration');
    }

    /**
     * @param  list<array{start: string, end: string}>  $windows
     */
    private function isWithinAnyWindow(array $windows, CarbonInterface $localNow): bool
    {
        if ($windows === []) {
            return false;
        }

        foreach ($windows as $window) {
            if ($this->isWithinWindow($window['start'], $window['end'], $localNow)) {
                return true;
            }
        }

        return false;
    }

    private function isWithinWindow(string $start, string $end, CarbonInterface $localNow): bool
    {
        $currentMinutes = ($localNow->hour * 60) + $localNow->minute;
        $startMinutes = $this->timeToMinutes($start);
        $endMinutes = $this->timeToMinutes($end);

        if ($startMinutes === $endMinutes) {
            return false;
        }

        if ($startMinutes < $endMinutes) {
            return $currentMinutes >= $startMinutes && $currentMinutes < $endMinutes;
        }

        // Overnight window (e.g. 20:00–08:00).
        return $currentMinutes >= $startMinutes || $currentMinutes < $endMinutes;
    }

    private function timeToMinutes(string $time): int
    {
        [$hour, $minute] = array_map('intval', explode(':', $time));

        return ($hour * 60) + $minute;
    }

    /**
     * @return array{
     *     allowed: bool,
     *     reason: ?string,
     *     remaining_seconds: ?int,
     *     used_seconds_today: int,
     *     daily_limit_minutes: ?int,
     *     schedule_enabled: bool,
     *     daily_limit_enabled: bool,
     *     schedule_windows: list<array{start: string, end: string}>,
     *     timezone: string
     * }
     */
    private function allowedPayload(int $usedSecondsToday, string $timezone): array
    {
        return [
            'allowed' => true,
            'reason' => null,
            'remaining_seconds' => null,
            'used_seconds_today' => $usedSecondsToday,
            'daily_limit_minutes' => null,
            'schedule_enabled' => false,
            'daily_limit_enabled' => false,
            'schedule_windows' => [],
            'timezone' => $timezone,
        ];
    }
}
