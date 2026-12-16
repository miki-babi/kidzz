<?php

namespace App\Actions\Sync;

use App\Actions\Games\CompleteGameSession;
use App\Actions\Onboarding\CompleteOnboarding;
use App\Enums\GameAttemptStatus;
use App\Models\Game;
use App\Models\GameAttempt;
use App\Models\GameScore;
use App\Models\SyncedEvent;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

class ApplySyncEvent
{
    public const STATUS_APPLIED = 'applied';

    public const STATUS_DUPLICATE = 'duplicate';

    public const STATUS_ERROR = 'error';

    public function __construct(
        private CompleteGameSession $completeGameSession,
        private CompleteOnboarding $completeOnboarding,
    ) {}

    /**
     * Apply one client-originated event. Idempotent on (user, client_event_id):
     * replays are free and reported as duplicates.
     *
     * @param  array<string, mixed>  $payload
     * @return array{status: string, message?: string}
     */
    public function handle(
        User $user,
        string $clientEventId,
        string $type,
        array $payload,
        CarbonInterface $occurredAt,
    ): array {
        $alreadyApplied = SyncedEvent::query()
            ->where('user_id', $user->id)
            ->where('client_event_id', $clientEventId)
            ->exists();

        if ($alreadyApplied) {
            return ['status' => self::STATUS_DUPLICATE];
        }

        try {
            return match ($type) {
                SyncedEvent::TYPE_GAME_RESULT => $this->applyGameResult($user, $clientEventId, $payload, $occurredAt),
                SyncedEvent::TYPE_HINT_USED => $this->applyHintUsed($user, $clientEventId, $payload, $occurredAt),
                SyncedEvent::TYPE_ONBOARDING_COMPLETED => $this->applyOnboardingCompleted($user, $clientEventId, $payload, $occurredAt),
                SyncedEvent::TYPE_SHADING_RESULT => $this->applyShadingResult($user, $clientEventId, $payload, $occurredAt),
                SyncedEvent::TYPE_CONTROLS_UPDATED => $this->applyControlsUpdated($user, $clientEventId, $payload, $occurredAt),
                default => ['status' => self::STATUS_ERROR, 'message' => "Unknown event type [{$type}]."],
            };
        } catch (Throwable $exception) {
            Log::warning('Sync event application failed.', [
                'user_id' => $user->id,
                'client_event_id' => $clientEventId,
                'type' => $type,
                'error' => $exception->getMessage(),
            ]);

            return ['status' => self::STATUS_ERROR, 'message' => $exception->getMessage()];
        }
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array{status: string, message?: string}
     */
    private function applyGameResult(User $user, string $clientEventId, array $payload, CarbonInterface $occurredAt): array
    {
        $game = $this->resolveGame($payload);

        if (! $game instanceof Game) {
            return ['status' => self::STATUS_ERROR, 'message' => 'Game not found.'];
        }

        if (! isset($payload['score'], $payload['duration']) || ! is_numeric($payload['score']) || ! is_numeric($payload['duration'])) {
            return ['status' => self::STATUS_ERROR, 'message' => 'Missing score or duration.'];
        }

        $this->completeGameSession->handle(
            $user,
            $game,
            (int) $payload['score'],
            (int) $payload['duration'],
            (int) ($payload['hint_count'] ?? 0),
            (int) ($payload['retry_count'] ?? 0),
            [],
            $occurredAt,
            $clientEventId,
        );

        return ['status' => self::STATUS_APPLIED];
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array{status: string, message?: string}
     */
    private function applyHintUsed(User $user, string $clientEventId, array $payload, CarbonInterface $occurredAt): array
    {
        $game = $this->resolveGame($payload);

        if (! $game instanceof Game) {
            return ['status' => self::STATUS_ERROR, 'message' => 'Game not found.'];
        }

        $gameScore = GameScore::query()->firstOrCreate(
            ['user_id' => $user->id, 'game_id' => $game->id],
            ['score' => 0, 'hint_used' => false],
        );

        if (! $gameScore->hint_used) {
            $gameScore->update(['hint_used' => true]);
        }

        $this->recordLedger($user, $clientEventId, SyncedEvent::TYPE_HINT_USED, [
            'game_route' => $game->routePath,
            'game_id' => $game->id,
        ], $occurredAt);

        return ['status' => self::STATUS_APPLIED];
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array{status: string, message?: string}
     */
    private function applyOnboardingCompleted(User $user, string $clientEventId, array $payload, CarbonInterface $occurredAt): array
    {
        $answers = $payload['answers'] ?? null;

        if (! is_array($answers) || $answers === []) {
            return ['status' => self::STATUS_ERROR, 'message' => 'Missing answers.'];
        }

        // The ledger row is written inside CompleteOnboarding (same pattern as
        // CompleteGameSession) — passing the client event id keeps it idempotent.
        $this->completeOnboarding->handle($user, ['answers' => $answers], $clientEventId);

        return ['status' => self::STATUS_APPLIED];
    }

    /**
     * Apply a completed shading playthrough: metrics + completion in one event.
     * Mirrors the passed-check half of RecordShadingCheck — the per-check flow
     * stays online-only, so a synced event always represents a finished attempt.
     *
     * @param  array<string, mixed>  $payload
     * @return array{status: string, message?: string}
     */
    private function applyShadingResult(User $user, string $clientEventId, array $payload, CarbonInterface $occurredAt): array
    {
        $game = $this->resolveGame($payload);

        if (! $game instanceof Game) {
            return ['status' => self::STATUS_ERROR, 'message' => 'Game not found.'];
        }

        foreach (['score', 'duration', 'overall_coverage', 'overall_color_accuracy', 'out_of_bounds_percentage'] as $key) {
            if (! isset($payload[$key]) || ! is_numeric($payload[$key])) {
                return ['status' => self::STATUS_ERROR, 'message' => "Missing or invalid {$key}."];
            }
        }

        $checkCount = max(1, (int) ($payload['check_count'] ?? 1));
        $hintCount = max(0, (int) ($payload['hint_count'] ?? 0));
        $versionId = (int) ($payload['game_version_id'] ?? 0);

        $version = $versionId > 0
            ? $game->versions()->whereKey($versionId)->first()
            : null;
        $version ??= $game->publishedVersion()->first();

        if ($version === null) {
            return ['status' => self::STATUS_ERROR, 'message' => 'No game version for shading attempt.'];
        }

        return DB::transaction(function () use ($user, $game, $clientEventId, $payload, $occurredAt, $checkCount, $hintCount, $version): array {
            $history = $this->completeGameSession->handle(
                $user,
                $game,
                (int) $payload['score'],
                (int) $payload['duration'],
                $hintCount,
                max(0, $checkCount - 1),
                [
                    'shading' => true,
                    'frontend_validated' => true,
                    'stars' => (int) ($payload['stars'] ?? 0),
                    'overall_coverage' => (float) $payload['overall_coverage'],
                    'overall_color_accuracy' => (float) $payload['overall_color_accuracy'],
                    'out_of_bounds_percentage' => (float) $payload['out_of_bounds_percentage'],
                    'check_count' => $checkCount,
                    'game_version_id' => $version->id,
                    'game_version' => $version->version,
                ],
                $occurredAt,
                $clientEventId,
            );

            GameAttempt::query()->create([
                'user_id' => $user->id,
                'game_id' => $game->id,
                'game_version_id' => $version->id,
                'game_history_id' => $history->id,
                'status' => GameAttemptStatus::Completed,
                'started_at' => $occurredAt,
                'ended_at' => $occurredAt,
                'score' => (int) $payload['score'],
                'stars' => (int) ($payload['stars'] ?? 0),
                'check_count' => $checkCount,
                'hint_count' => $hintCount,
                'undo_count' => max(0, (int) ($payload['undo_count'] ?? 0)),
                'redo_count' => max(0, (int) ($payload['redo_count'] ?? 0)),
                'overall_coverage' => (float) $payload['overall_coverage'],
                'overall_color_accuracy' => (float) $payload['overall_color_accuracy'],
                'out_of_bounds_percentage' => (float) $payload['out_of_bounds_percentage'],
            ]);

            return ['status' => self::STATUS_APPLIED];
        });
    }

    /**
     * Device-originated parental-control writes. The row's updated_at is set
     * to the event time (not ingest time) so the conflict rule — server copy
     * wins only when newer — compares content timestamps on both sides.
     *
     * @param  array<string, mixed>  $payload
     * @return array{status: string, message?: string}
     */
    private function applyControlsUpdated(User $user, string $clientEventId, array $payload, CarbonInterface $occurredAt): array
    {
        $windows = [];

        foreach ((array) ($payload['schedule_windows'] ?? []) as $window) {
            if (! is_array($window) || ! isset($window['start'], $window['end'])) {
                continue;
            }

            $windows[] = ['start' => (string) $window['start'], 'end' => (string) $window['end']];
        }

        $dailyLimitEnabled = (bool) ($payload['daily_limit_enabled'] ?? false);

        // Direct assignment for updated_at: mass assignment would drop it
        // (not fillable) and Eloquent only preserves it when dirty.
        $controls = $user->parentalControl()->firstOrNew(['user_id' => $user->id]);
        $controls->fill([
            'schedule_enabled' => (bool) ($payload['schedule_enabled'] ?? false),
            'schedule_windows' => $windows,
            'daily_limit_enabled' => $dailyLimitEnabled,
            'daily_limit_minutes' => $dailyLimitEnabled
                ? max(1, (int) ($payload['daily_limit_minutes'] ?? 30))
                : null,
            'timezone' => (string) ($payload['timezone'] ?? 'Africa/Addis_Ababa'),
        ]);
        $controls->updated_at = $occurredAt;
        $controls->save();

        $this->recordLedger($user, $clientEventId, SyncedEvent::TYPE_CONTROLS_UPDATED, $payload, $occurredAt);

        return ['status' => self::STATUS_APPLIED];
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function resolveGame(array $payload): ?Game
    {
        $route = $payload['game_route'] ?? null;

        if (is_string($route) && $route !== '') {
            return Game::query()->where('routePath', $route)->first();
        }

        $gameId = $payload['game_id'] ?? null;

        if (is_numeric($gameId)) {
            return Game::query()->find((int) $gameId);
        }

        return null;
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function recordLedger(User $user, string $clientEventId, string $type, array $payload, CarbonInterface $occurredAt): void
    {
        SyncedEvent::query()->create([
            'user_id' => $user->id,
            'client_event_id' => $clientEventId,
            'type' => $type,
            'payload' => $payload,
            'occurred_at' => $occurredAt,
        ]);
    }
}
