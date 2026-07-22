<?php

namespace App\Models;

use Database\Factories\ParentalControlFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property bool $schedule_enabled
 * @property list<array{start: string, end: string}>|null $schedule_windows
 * @property bool $daily_limit_enabled
 * @property int|null $daily_limit_minutes
 * @property string $timezone
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User|null $user
 */
class ParentalControl extends Model
{
    /** @use HasFactory<ParentalControlFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'schedule_enabled',
        'schedule_windows',
        'daily_limit_enabled',
        'daily_limit_minutes',
        'timezone',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'schedule_enabled' => 'boolean',
            'schedule_windows' => 'array',
            'daily_limit_enabled' => 'boolean',
            'daily_limit_minutes' => 'integer',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return list<array{start: string, end: string}>
     */
    public function normalizedScheduleWindows(): array
    {
        $windows = $this->schedule_windows ?? [];

        if (! is_array($windows)) {
            return [];
        }

        $normalized = [];

        foreach ($windows as $window) {
            if (! is_array($window)) {
                continue;
            }

            $start = $this->formatTimeValue($window['start'] ?? null);
            $end = $this->formatTimeValue($window['end'] ?? null);

            if ($start === null || $end === null) {
                continue;
            }

            $normalized[] = [
                'start' => $start,
                'end' => $end,
            ];
        }

        return $normalized;
    }

    private function formatTimeValue(mixed $value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        if ($value instanceof Carbon) {
            return $value->format('H:i');
        }

        return substr((string) $value, 0, 5);
    }
}
