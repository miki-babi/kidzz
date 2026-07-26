<?php

namespace App\Http\Requests\Shading;

use App\Models\Game;
use App\Models\GameAttempt;
use Illuminate\Foundation\Http\FormRequest;

class RecordShadingCheckRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $game = $this->route('game');
        $attempt = $this->route('attempt');

        return $user !== null
            && $game instanceof Game
            && $attempt instanceof GameAttempt
            && $attempt->user_id === $user->id
            && $attempt->game_id === $game->id;
    }

    protected function prepareForValidation(): void
    {
        $regions = collect($this->input('regions', []))
            ->map(function (mixed $region): mixed {
                if (! is_array($region)) {
                    return $region;
                }

                return [
                    'region_key' => $region['region_key'] ?? $region['regionKey'] ?? null,
                    'coverage' => $region['coverage'] ?? null,
                    'color_accuracy' => $region['color_accuracy'] ?? $region['colorAccuracy'] ?? null,
                    'passed' => $region['passed'] ?? null,
                ];
            })
            ->all();

        $this->merge([
            'idempotency_key' => $this->input('idempotency_key', $this->input('idempotencyKey')),
            'duration_ms' => $this->input('duration_ms', $this->input('durationMs')),
            'hint_count' => $this->input('hint_count', $this->input('hintCount')),
            'undo_count' => $this->input('undo_count', $this->input('undoCount')),
            'redo_count' => $this->input('redo_count', $this->input('redoCount')),
            'check_sequence' => $this->input('check_sequence', $this->input('checkSequence')),
            'passed' => $this->input('passed', $this->input('completed')),
            'overall_coverage' => $this->input(
                'overall_coverage',
                $this->input('overallCoverage'),
            ),
            'overall_color_accuracy' => $this->input(
                'overall_color_accuracy',
                $this->input('overallColorAccuracy'),
            ),
            'out_of_bounds_percentage' => $this->input(
                'out_of_bounds_percentage',
                $this->input('outOfBoundsPercentage'),
            ),
            'regions' => $regions,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'idempotency_key' => ['required', 'string', 'max:100'],
            'duration_ms' => ['required', 'integer', 'min:0', 'max:86400000'],
            'hint_count' => ['required', 'integer', 'min:0', 'max:10000'],
            'undo_count' => ['required', 'integer', 'min:0', 'max:100000'],
            'redo_count' => ['required', 'integer', 'min:0', 'max:100000'],
            'check_sequence' => ['required', 'integer', 'min:1'],
            'passed' => ['required', 'boolean'],
            'score' => ['required', 'integer', 'between:0,100'],
            'stars' => ['required', 'integer', 'between:0,3'],
            'overall_coverage' => ['required', 'numeric', 'between:0,1'],
            'overall_color_accuracy' => ['required', 'numeric', 'between:0,1'],
            'out_of_bounds_percentage' => ['required', 'numeric', 'between:0,1'],
            'regions' => ['required', 'array', 'max:'.config('shading.max_regions', 64)],
            'regions.*.region_key' => ['required', 'string', 'max:64', 'distinct:strict'],
            'regions.*.coverage' => ['required', 'numeric', 'between:0,1'],
            'regions.*.color_accuracy' => ['required', 'numeric', 'between:0,1'],
            'regions.*.passed' => ['required', 'boolean'],
        ];
    }
}
