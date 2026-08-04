<?php

namespace App\Http\Requests\Tracing;

use App\Models\Game;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class SaveTracingDraftRequest extends FormRequest
{
    public function authorize(): bool
    {
        $game = $this->route('game');

        return $game instanceof Game
            && ($this->user()?->can('manage', $game) ?? false);
    }

    protected function prepareForValidation(): void
    {
        $payload = $this->input('payload');

        if (! is_string($payload) || $payload === '') {
            return;
        }

        $decoded = json_decode($payload, true);

        if (! is_array($decoded)) {
            $this->merge([
                'payload' => null,
            ]);

            return;
        }

        $this->merge($decoded);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $maxRounds = (int) config('tracing.max_rounds', 32);
        $maxStrokes = (int) config('tracing.max_strokes_per_round', 24);
        $maxWaypoints = (int) config('tracing.max_waypoints_per_stroke', 64);

        return [
            'revision' => ['required', 'integer', 'min:1'],
            'settings' => ['required', 'array'],
            'settings.hitRadius' => ['required', 'numeric', 'min:4', 'max:40'],
            'rounds' => ['present', 'array', 'max:'.$maxRounds],
            'rounds.*.id' => ['required', 'string', 'max:64', 'distinct:strict'],
            'rounds.*.label' => ['required', 'string', 'max:120'],
            'rounds.*.sortOrder' => ['required', 'integer', 'min:0'],
            'rounds.*.strokes' => ['present', 'array', 'max:'.$maxStrokes],
            'rounds.*.strokes.*.id' => ['required', 'string', 'max:64'],
            'rounds.*.strokes.*.width' => ['required', 'numeric', 'min:4', 'max:40'],
            'rounds.*.strokes.*.waypoints' => ['present', 'array', 'max:'.$maxWaypoints],
            'rounds.*.strokes.*.waypoints.*.x' => ['required', 'numeric', 'min:0', 'max:100'],
            'rounds.*.strokes.*.waypoints.*.y' => ['required', 'numeric', 'min:0', 'max:100'],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                foreach ($this->input('rounds', []) as $roundIndex => $round) {
                    if (! is_array($round)) {
                        continue;
                    }

                    $strokeIds = [];

                    foreach ($round['strokes'] ?? [] as $strokeIndex => $stroke) {
                        if (! is_array($stroke)) {
                            continue;
                        }

                        $strokeId = $stroke['id'] ?? null;

                        if (is_string($strokeId)) {
                            if (in_array($strokeId, $strokeIds, true)) {
                                $validator->errors()->add(
                                    "rounds.{$roundIndex}.strokes.{$strokeIndex}.id",
                                    'Stroke ids must be unique within a round.',
                                );
                            }

                            $strokeIds[] = $strokeId;
                        }
                    }
                }
            },
        ];
    }
}
