<?php

namespace App\Console\Commands\Games;

use App\Enums\GameAttemptStatus;
use App\Models\GameAttempt;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('games:abandon-stale-shading-attempts')]
#[Description('Abandon shading attempts that have exceeded the configured age limit')]
class AbandonStaleShadingAttemptsCommand extends Command
{
    public function handle(): int
    {
        $cutoff = now()->subHours(
            max(1, (int) config('shading.stale_attempt_hours', 6)),
        );
        $endedAt = now();

        $count = GameAttempt::query()
            ->where('status', GameAttemptStatus::InProgress)
            ->where('started_at', '<=', $cutoff)
            ->update([
                'status' => GameAttemptStatus::Abandoned,
                'ended_at' => $endedAt,
                'updated_at' => $endedAt,
            ]);

        $this->info("Abandoned {$count} stale shading attempt(s).");

        return self::SUCCESS;
    }
}
