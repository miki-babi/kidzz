<?php

namespace App\Http\Requests\Shading;

use App\Models\Game;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\File;
use Illuminate\Validation\Validator;

class SaveShadingDraftRequest extends FormRequest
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
        $maxRegions = (int) config('shading.max_regions', 64);
        $maxCommands = (int) config('shading.max_commands_per_region', 500);
        $maxDimension = (int) config('shading.max_gameplay_dimension', 2048);
        $maxUploadKilobytes = (int) config('shading.max_upload_kilobytes', 10240);

        return [
            'revision' => ['required', 'integer', 'min:1'],
            'editor_state' => ['required', 'array'],
            'editor_state.regions' => ['required', 'array', 'max:'.$maxRegions],
            'editor_state.regions.*.key' => ['required', 'string', 'max:64', 'distinct:strict'],
            'editor_state.regions.*.commands' => ['required', 'array', 'max:'.$maxCommands],
            'editor_state.regions.*.commands.*.type' => ['required', 'string', 'in:polygon,paint,erase'],
            'editor_state.regions.*.commands.*.points' => ['required', 'array', 'max:10000'],
            'editor_state.regions.*.commands.*.points.*.x' => ['required', 'numeric', 'min:0', 'max:'.$maxDimension],
            'editor_state.regions.*.commands.*.points.*.y' => ['required', 'numeric', 'min:0', 'max:'.$maxDimension],
            'editor_state.regions.*.commands.*.brushSize' => ['nullable', 'numeric', 'min:1', 'max:128'],
            'settings' => ['required', 'array'],
            'settings.allowUndo' => ['required', 'boolean'],
            'settings.allowEraser' => ['required', 'boolean'],
            'settings.allowHints' => ['required', 'boolean'],
            'settings.palette' => ['required', 'array', 'min:1', 'max:24'],
            'settings.palette.*' => ['required', 'string', 'regex:/^#[0-9a-fA-F]{6}$/', 'distinct:ignore_case'],
            'settings.brushSizes' => ['required', 'array', 'min:1', 'max:12'],
            'settings.brushSizes.*' => ['required', 'integer', 'min:1', 'max:128', 'distinct:strict'],
            'settings.defaultBrushSize' => ['required', 'integer', 'min:1', 'max:128'],
            'rewards' => ['required', 'array'],
            'rewards.starThresholds' => ['required', 'array', 'size:3'],
            'rewards.starThresholds.*' => ['required', 'integer', 'min:0', 'max:100'],
            'regions' => ['required', 'array', 'max:'.$maxRegions],
            'regions.*.key' => ['required', 'string', 'max:64', 'distinct:strict'],
            'regions.*.name' => ['required', 'string', 'max:120'],
            'regions.*.mask_color' => [
                'required',
                'string',
                'regex:/^#[0-9a-fA-F]{6}$/',
                'distinct:ignore_case',
            ],
            'regions.*.target_color' => ['required', 'string', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'regions.*.required' => ['required', 'boolean'],
            'regions.*.required_coverage' => ['required', 'numeric', 'min:0.1', 'max:1'],
            'regions.*.color_tolerance' => ['required', 'integer', 'min:0', 'max:255'],
            'regions.*.hint' => ['nullable', 'string', 'max:500'],
            'regions.*.points' => ['required', 'integer', 'min:1', 'max:1000'],
            'regions.*.sort_order' => ['required', 'integer', 'min:0'],
            'regions.*.pixel_count' => ['nullable', 'integer', 'min:0'],
            'mask' => [
                'nullable',
                File::image()
                    ->types(['png'])
                    ->max($maxUploadKilobytes),
            ],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $thresholds = $this->input('rewards.starThresholds', []);

                if (
                    is_array($thresholds)
                    && count($thresholds) === 3
                    && ! ($thresholds[0] <= $thresholds[1] && $thresholds[1] <= $thresholds[2])
                ) {
                    $validator->errors()->add(
                        'rewards.starThresholds',
                        'Star thresholds must be non-decreasing.',
                    );
                }

                $brushSizes = $this->input('settings.brushSizes', []);
                $defaultBrushSize = $this->input('settings.defaultBrushSize');

                if (
                    is_array($brushSizes)
                    && is_numeric($defaultBrushSize)
                    && ! in_array((int) $defaultBrushSize, array_map('intval', $brushSizes), true)
                ) {
                    $validator->errors()->add(
                        'settings.defaultBrushSize',
                        'The default brush size must be included in the brush size choices.',
                    );
                }

                $regionKeys = collect($this->input('regions', []))
                    ->pluck('key')
                    ->filter(fn (mixed $key): bool => is_string($key))
                    ->sort()
                    ->values();
                $editorRegionKeys = collect($this->input('editor_state.regions', []))
                    ->pluck('key')
                    ->filter(fn (mixed $key): bool => is_string($key))
                    ->sort()
                    ->values();

                if ($regionKeys->all() !== $editorRegionKeys->all()) {
                    $validator->errors()->add(
                        'editor_state.regions',
                        'Editor regions must match the configured region keys.',
                    );
                }

                foreach ($this->input('editor_state.regions', []) as $regionIndex => $region) {
                    if (! is_array($region)) {
                        continue;
                    }

                    foreach ($region['commands'] ?? [] as $commandIndex => $command) {
                        if (! is_array($command)) {
                            continue;
                        }

                        $type = $command['type'] ?? null;
                        $points = $command['points'] ?? [];
                        $minimumPoints = $type === 'polygon' ? 3 : 1;

                        if (is_array($points) && count($points) < $minimumPoints) {
                            $validator->errors()->add(
                                "editor_state.regions.{$regionIndex}.commands.{$commandIndex}.points",
                                $type === 'polygon'
                                    ? 'Polygon commands require at least three points.'
                                    : 'Stroke commands require at least one point.',
                            );
                        }

                        if (
                            in_array($type, ['paint', 'erase'], true)
                            && ! is_numeric($command['brushSize'] ?? null)
                        ) {
                            $validator->errors()->add(
                                "editor_state.regions.{$regionIndex}.commands.{$commandIndex}.brushSize",
                                'Paint and erase commands require a brush size.',
                            );
                        }
                    }
                }
            },
        ];
    }
}
