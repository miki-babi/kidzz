<?php

namespace App\Actions\Games\Shading;

use App\Actions\Games\CompleteGameSession;
use App\Enums\GameAttemptStatus;
use App\Models\Game;
use App\Models\GameAttempt;
use App\Models\GameAttemptCheck;
use App\Models\RegionResult;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

class RecordShadingCheck
{
    public function __construct(
        private CompleteGameSession $completeGameSession,
    ) {}

    /**
     * The browser owns all drawing validation. Laravel only persists bounded
     * summaries and trusts the submitted passed flag as the completion gate.
     *
     * @param  array{
     *     idempotency_key: string,
     *     duration_ms: int,
     *     hint_count: int,
     *     undo_count: int,
     *     redo_count: int,
     *     check_sequence: int,
     *     passed: bool,
     *     score: int,
     *     stars: int,
     *     overall_coverage: float|int,
     *     overall_color_accuracy: float|int,
     *     out_of_bounds_percentage: float|int,
     *     regions: list<array{
     *         region_key: string,
     *         coverage: float|int,
     *         color_accuracy: float|int,
     *         passed: bool
     *     }>
     * }  $payload
     * @return array{check: GameAttemptCheck, attempt: GameAttempt, response: array<string, mixed>}
     */
    public function handle(User $user, Game $game, GameAttempt $attempt, array $payload): array
    {
        return DB::transaction(function () use ($user, $game, $attempt, $payload): array {
            $attempt = GameAttempt::query()->whereKey($attempt->id)->lockForUpdate()->firstOrFail();

            if ($attempt->user_id !== $user->id || $attempt->game_id !== $game->id) {
                throw ValidationException::withMessages([
                    'attempt' => 'Attempt does not belong to this player or game.',
                ]);
            }

            $existing = $attempt->checks()
                ->where('idempotency_token', $payload['idempotency_key'])
                ->first();

            if ($existing instanceof GameAttemptCheck) {
                return [
                    'check' => $existing,
                    'attempt' => $attempt,
                    'response' => $existing->response_json,
                ];
            }

            if ($attempt->status !== GameAttemptStatus::InProgress) {
                throw ValidationException::withMessages([
                    'attempt' => 'Attempt is no longer in progress.',
                ]);
            }

            if ($attempt->checks()->where('sequence', $payload['check_sequence'])->exists()) {
                throw new ConflictHttpException('A different result already uses this check sequence.');
            }

            $version = $attempt->version()->with('regions')->firstOrFail();

            if ($version->game_id !== $game->id) {
                throw ValidationException::withMessages([
                    'attempt' => 'Attempt version does not belong to this game.',
                ]);
            }

            $regionsByKey = $version->regions->keyBy('key');
            $regionRows = [];

            foreach ($payload['regions'] as $summary) {
                $region = $regionsByKey->get($summary['region_key']);

                if ($region === null) {
                    throw ValidationException::withMessages([
                        'regions' => "Region {$summary['region_key']} does not belong to this game version.",
                    ]);
                }

                $regionRows[] = [
                    'region' => $region,
                    'coverage' => (float) $summary['coverage'],
                    'color_accuracy' => (float) $summary['color_accuracy'],
                    'passed' => (bool) $summary['passed'],
                ];
            }

            $passed = (bool) $payload['passed'];
            $response = [
                'passed' => $passed,
                'completed' => $passed,
                'score' => (int) $payload['score'],
                'stars' => (int) $payload['stars'],
                'overallCoverage' => (float) $payload['overall_coverage'],
                'overallColorAccuracy' => (float) $payload['overall_color_accuracy'],
                'outOfBoundsPercentage' => (float) $payload['out_of_bounds_percentage'],
                'regions' => collect($regionRows)->map(fn (array $row): array => [
                    'regionKey' => $row['region']->key,
                    'coverage' => $row['coverage'],
                    'colorAccuracy' => $row['color_accuracy'],
                    'passed' => $row['passed'],
                ])->values()->all(),
            ];

            $check = $attempt->checks()->create([
                'idempotency_token' => $payload['idempotency_key'],
                'sequence' => (int) $payload['check_sequence'],
                'score' => (int) $payload['score'],
                'stars' => (int) $payload['stars'],
                'completed' => $passed,
                'overall_coverage' => (float) $payload['overall_coverage'],
                'overall_color_accuracy' => (float) $payload['overall_color_accuracy'],
                'out_of_bounds_percentage' => (float) $payload['out_of_bounds_percentage'],
                'response_json' => $response,
            ]);

            foreach ($regionRows as $row) {
                RegionResult::query()->create([
                    'game_attempt_check_id' => $check->id,
                    'game_region_id' => $row['region']->id,
                    'region_key' => $row['region']->key,
                    'coverage' => $row['coverage'],
                    'color_accuracy' => $row['color_accuracy'],
                    'passed' => $row['passed'],
                ]);
            }

            $attempt->fill([
                'check_count' => max($attempt->check_count, (int) $payload['check_sequence']),
                'hint_count' => max($attempt->hint_count, (int) $payload['hint_count']),
                'undo_count' => max($attempt->undo_count, (int) $payload['undo_count']),
                'redo_count' => max($attempt->redo_count, (int) $payload['redo_count']),
                'overall_coverage' => (float) $payload['overall_coverage'],
                'overall_color_accuracy' => (float) $payload['overall_color_accuracy'],
                'out_of_bounds_percentage' => (float) $payload['out_of_bounds_percentage'],
                'score' => (int) $payload['score'],
                'stars' => (int) $payload['stars'],
                'summary_json' => $response,
            ])->save();

            if ($passed && $attempt->game_history_id === null) {
                $history = $this->completeGameSession->handle(
                    $user,
                    $game,
                    (int) $payload['score'],
                    (int) round(((int) $payload['duration_ms']) / 1000),
                    (int) $payload['hint_count'],
                    max(0, (int) $payload['check_sequence'] - 1),
                    [
                        'shading' => true,
                        'frontend_validated' => true,
                        'stars' => (int) $payload['stars'],
                        'overall_coverage' => (float) $payload['overall_coverage'],
                        'overall_color_accuracy' => (float) $payload['overall_color_accuracy'],
                        'out_of_bounds_percentage' => (float) $payload['out_of_bounds_percentage'],
                        'check_count' => (int) $payload['check_sequence'],
                        'game_version_id' => $version->id,
                        'game_version' => $version->version,
                    ],
                );

                $attempt->fill([
                    'status' => GameAttemptStatus::Completed,
                    'ended_at' => now(),
                    'game_history_id' => $history->id,
                ])->save();
            }

            return [
                'check' => $check,
                'attempt' => $attempt->fresh(),
                'response' => $response,
            ];
        });
    }
}
