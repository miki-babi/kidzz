<?php

namespace App\Http\Requests\Admin\Concerns;

use App\Enums\GameEngine;
use App\Rules\NumericRangeString;
use App\Rules\TargetSkillScores;
use App\Support\VoiceLanguage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
 * Shared validation rules for the game payload — parity with the Filament
 * GameForm schema. Inactive engine configs are excluded entirely so a
 * half-filled matching config never blocks saving an emotions game.
 */
trait ValidatesGamePayload
{
    /**
     * Drop inactive engine configs before validation so a half-filled
     * matching config never blocks saving an emotions game — the
     * normalizer nulls them anyway.
     */
    protected function prepareGamePayloadForValidation(): void
    {
        $engine = (string) $this->input('engine', '');
        $configByEngine = [
            'matching' => 'matching_config',
            'emotions' => 'emotions_config',
            'story' => 'story_config',
            'speech' => 'speech_config',
        ];

        $stripped = [];

        foreach ($configByEngine as $configEngine => $key) {
            if ($configEngine !== $engine) {
                $stripped[$key] = null;
            }
        }

        if ($stripped !== []) {
            $this->merge($stripped);
        }
    }

    /**
     * @return array<string, mixed>
     */
    protected function gameRules(bool $updating): array
    {
        $routePathUnique = Rule::unique('games', 'routePath');

        if ($updating) {
            $routePathUnique->ignore($this->route('game'));
        }

        $engines = collect(GameEngine::cases())->map->value->all();
        $voiceLanguages = VoiceLanguage::codes();

        return [
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'routePath' => ['required', 'string', 'max:255', $routePathUnique],
            'engine' => ['required', 'string', Rule::in($engines)],
            'available_on_web' => [
                'boolean',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if (! filter_var($value, FILTER_VALIDATE_BOOLEAN) && ! filter_var($this->input('available_on_mobile'), FILTER_VALIDATE_BOOLEAN)) {
                        $fail('Select at least one platform.');
                    }
                },
            ],
            'available_on_mobile' => ['boolean'],
            'imagePath' => ['nullable', 'string', 'max:2048'],
            'category' => ['nullable', 'string', 'max:255'],
            'status' => ['required', 'string', Rule::in(['active', 'draft', 'inactive'])],
            'level' => ['required', 'integer', Rule::in([1, 2, 3])],
            'min_age' => ['nullable', 'integer', 'min:0', 'max:255'],
            'max_age' => ['nullable', 'integer', 'min:0', 'max:255', 'gte:min_age'],

            'target_skills' => ['nullable', 'array', new TargetSkillScores],
            'target_skills.*.skill_id' => ['required', 'integer', 'exists:skills,id'],
            'target_skills.*.score_range' => ['required', 'string', new NumericRangeString],
            'skill_awards' => ['nullable', 'array'],
            'skill_awards.*.skill_id' => ['required', 'integer', 'exists:skills,id'],
            'skill_awards.*.award' => ['required', 'integer', 'min:0'],
            'skill_regressions' => ['nullable', 'array'],
            'skill_regressions.*.skill_id' => ['required', 'integer', 'exists:skills,id'],
            'skill_regressions.*.regression' => ['required', 'integer', 'min:1'],
            'hints' => ['nullable', 'array'],
            'hints.*' => ['string', 'max:500'],
            'learning_objectives' => ['nullable', 'array'],
            'learning_objectives.*' => ['string', 'max:500'],
            'sensory_characteristics' => ['nullable', 'array'],
            'sensory_characteristics.*.key' => ['required', 'string', 'max:255'],
            'sensory_characteristics.*.value' => ['nullable', 'string', 'max:255'],
            'gameplay' => ['nullable', 'array'],
            'gameplay.*.key' => ['required', 'string', 'max:255'],
            'gameplay.*.value' => ['nullable', 'string', 'max:255'],
            'hint_penalty_threshold' => ['nullable', 'integer', 'min:1'],
            'retry_penalty_threshold' => ['nullable', 'integer', 'min:1'],
            'score_regression' => ['required', 'integer', 'min:0'],

            // Matching engine
            'matching_config' => ['exclude_unless:engine,matching', 'required_if:engine,matching', 'array'],
            'matching_config.instruction' => ['required_if:engine,matching', 'string', 'max:255'],
            'matching_config.skill' => ['required_if:engine,matching', 'string', 'exists:skills,slug'],
            'matching_config.rounds' => ['required_if:engine,matching', 'array', 'min:1'],
            'matching_config.rounds.*.center' => ['required', 'array'],
            'matching_config.rounds.*.center.label' => ['required', 'string', 'max:255'],
            'matching_config.rounds.*.center.type' => ['required', 'string', Rule::in(['image', 'color'])],
            'matching_config.rounds.*.center.asset' => ['nullable', 'string', 'max:2048'],
            'matching_config.rounds.*.center.color' => ['nullable', 'string', 'max:32'],
            'matching_config.rounds.*.choices' => ['required', 'array', 'min:2'],
            'matching_config.rounds.*.choices.*.key' => ['required', 'string', 'max:64'],
            'matching_config.rounds.*.choices.*.label' => ['required', 'string', 'max:255'],
            'matching_config.rounds.*.choices.*.type' => ['required', 'string', Rule::in(['image', 'color'])],
            'matching_config.rounds.*.choices.*.asset' => ['nullable', 'string', 'max:2048'],
            'matching_config.rounds.*.choices.*.color' => ['nullable', 'string', 'max:32'],
            'matching_config.rounds.*.correct_key' => ['required', 'string', 'max:64'],
            'matching_config.rounds.*.voice.en' => ['nullable', 'string', 'max:2048'],
            'matching_config.rounds.*.voice.am' => ['nullable', 'string', 'max:2048'],

            // Emotions engine
            'emotions_config' => ['exclude_unless:engine,emotions', 'required_if:engine,emotions', 'array'],
            'emotions_config.instruction' => ['required_if:engine,emotions', 'string', 'max:255'],
            'emotions_config.skill' => ['required_if:engine,emotions', 'string', 'exists:skills,slug'],
            'emotions_config.rounds' => ['required_if:engine,emotions', 'array', 'min:1'],
            'emotions_config.rounds.*.instruction' => ['required', 'string', 'max:255'],
            'emotions_config.rounds.*.choices' => ['required', 'array', 'min:2'],
            'emotions_config.rounds.*.choices.*.key' => ['required', 'string', 'max:64'],
            'emotions_config.rounds.*.choices.*.label' => ['required', 'string', 'max:255'],
            'emotions_config.rounds.*.choices.*.media_type' => ['required', 'string', Rule::in(['image', 'video'])],
            'emotions_config.rounds.*.choices.*.asset' => ['required', 'string', 'max:2048'],
            'emotions_config.rounds.*.correct_key' => ['required', 'string', 'max:64'],
            'emotions_config.rounds.*.voice.en' => ['nullable', 'string', 'max:2048'],
            'emotions_config.rounds.*.voice.am' => ['nullable', 'string', 'max:2048'],

            // Story engine
            'story_config' => ['exclude_unless:engine,story', 'required_if:engine,story', 'array'],
            'story_config.pages' => ['required_if:engine,story', 'array', 'min:1'],
            'story_config.pages.*.illustration' => ['required', 'string', 'max:2048'],
            'story_config.pages.*.text.en' => ['required', 'string'],
            'story_config.pages.*.text.am' => ['nullable', 'string'],
            'story_config.pages.*.voice.en' => ['nullable', 'string', 'max:2048'],
            'story_config.pages.*.voice.am' => ['nullable', 'string', 'max:2048'],

            // Speech engine
            'speech_config' => ['exclude_unless:engine,speech', 'required_if:engine,speech', 'array'],
            'speech_config.instruction' => ['required_if:engine,speech', 'string', 'max:255'],
            'speech_config.skill' => ['required_if:engine,speech', 'string', 'exists:skills,slug'],
            'speech_config.rounds' => ['required_if:engine,speech', 'array', 'min:1'],
            'speech_config.rounds.*.label' => ['required', 'string', 'max:255'],
            'speech_config.rounds.*.intended_text' => ['required', 'string', 'max:500'],
            'speech_config.rounds.*.language' => ['required', 'string', Rule::in($voiceLanguages)],
            'speech_config.rounds.*.image' => ['nullable', 'string', 'max:2048'],
            'speech_config.rounds.*.voice.en' => ['nullable', 'string', 'max:2048'],
            'speech_config.rounds.*.voice.am' => ['nullable', 'string', 'max:2048'],
        ];
    }

    /**
     * Per-round choice-key uniqueness + correct_key membership — better
     * validation than Filament could do declaratively.
     */
    protected function validateGameStructure(Validator $validator): void
    {
        foreach (['matching_config', 'emotions_config'] as $configKey) {
            $config = $this->input($configKey);

            if (! is_array($config)) {
                continue;
            }

            foreach ((array) ($config['rounds'] ?? []) as $roundIndex => $round) {
                if (! is_array($round)) {
                    continue;
                }

                if ($configKey === 'matching_config') {
                    $center = is_array($round['center'] ?? null) ? $round['center'] : [];
                    $centerType = (string) ($center['type'] ?? 'image');

                    if ($centerType === 'image' && empty($center['asset'])) {
                        $validator->errors()->add(
                            "{$configKey}.rounds.{$roundIndex}.center.asset",
                            'An image is required for image-type centers.',
                        );
                    }

                    if ($centerType === 'color' && empty($center['color'])) {
                        $validator->errors()->add(
                            "{$configKey}.rounds.{$roundIndex}.center.color",
                            'A color is required for color-type centers.',
                        );
                    }
                }

                $keys = [];
                $labels = [];

                foreach ((array) ($round['choices'] ?? []) as $choiceIndex => $choice) {
                    if (! is_array($choice)) {
                        continue;
                    }

                    $key = (string) ($choice['key'] ?? '');

                    if ($key !== '') {
                        if (in_array($key, $keys, true)) {
                            $validator->errors()->add(
                                "{$configKey}.rounds.{$roundIndex}.choices.{$choiceIndex}.key",
                                'Choice keys must be unique within a round.',
                            );
                        }

                        $keys[] = $key;
                        $labels[$key] = (string) ($choice['label'] ?? $key);
                    }

                    // Type-conditional asset/color requirement for matching choices.
                    if ($configKey === 'matching_config') {
                        $type = (string) ($choice['type'] ?? 'image');

                        if ($type === 'image' && empty($choice['asset'])) {
                            $validator->errors()->add(
                                "{$configKey}.rounds.{$roundIndex}.choices.{$choiceIndex}.asset",
                                'An image is required for image-type choices.',
                            );
                        }

                        if ($type === 'color' && empty($choice['color'])) {
                            $validator->errors()->add(
                                "{$configKey}.rounds.{$roundIndex}.choices.{$choiceIndex}.color",
                                'A color is required for color-type choices.',
                            );
                        }
                    }
                }

                $correctKey = (string) ($round['correct_key'] ?? '');

                if ($correctKey !== '' && $keys !== [] && ! in_array($correctKey, $keys, true)) {
                    $validator->errors()->add(
                        "{$configKey}.rounds.{$roundIndex}.correct_key",
                        'The correct choice must be one of the round choices.',
                    );
                }
            }
        }

        // Distinct skill rows in metadata repeaters.
        foreach (['target_skills', 'skill_awards', 'skill_regressions'] as $listKey) {
            $rows = $this->input($listKey);

            if (! is_array($rows)) {
                continue;
            }

            $seen = [];

            foreach ($rows as $index => $row) {
                if (! is_array($row)) {
                    continue;
                }

                $skillId = $row['skill_id'] ?? null;

                if ($skillId === null || $skillId === '') {
                    continue;
                }

                if (in_array($skillId, $seen, true)) {
                    $validator->errors()->add(
                        "{$listKey}.{$index}.skill_id",
                        'Each skill can only be added once.',
                    );
                }

                $seen[] = $skillId;
            }
        }
    }

    /**
     * @return array<string, string>
     */
    protected function gameMessages(): array
    {
        return [
            'matching_config.rounds.*.choices.min' => 'Each round needs at least two choices.',
            'emotions_config.rounds.*.choices.min' => 'Each round needs at least two face choices.',
            'matching_config.rounds.min' => 'Add at least one round.',
            'emotions_config.rounds.min' => 'Add at least one round.',
            'story_config.pages.min' => 'Add at least one page.',
            'speech_config.rounds.min' => 'Add at least one round.',
        ];
    }
}
