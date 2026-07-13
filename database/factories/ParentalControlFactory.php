<?php

namespace Database\Factories;

use App\Models\ParentalControl;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ParentalControl>
 */
class ParentalControlFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'schedule_enabled' => false,
            'schedule_windows' => [],
            'daily_limit_enabled' => false,
            'daily_limit_minutes' => null,
            'timezone' => 'Africa/Addis_Ababa',
        ];
    }

    /**
     * @param  list<array{start: string, end: string}>|string  $windowsOrStart
     */
    public function withSchedule(
        array|string $windowsOrStart = '16:00',
        ?string $end = '19:00',
    ): static {
        $windows = is_array($windowsOrStart)
            ? $windowsOrStart
            : [['start' => $windowsOrStart, 'end' => $end ?? '19:00']];

        return $this->state(fn (array $attributes): array => [
            'schedule_enabled' => true,
            'schedule_windows' => $windows,
        ]);
    }

    public function withDailyLimit(int $minutes = 30): static
    {
        return $this->state(fn (array $attributes): array => [
            'daily_limit_enabled' => true,
            'daily_limit_minutes' => $minutes,
        ]);
    }
}
