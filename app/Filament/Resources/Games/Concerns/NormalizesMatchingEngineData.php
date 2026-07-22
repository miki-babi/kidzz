<?php

namespace App\Filament\Resources\Games\Concerns;

use App\Enums\GameEngine;

trait NormalizesMatchingEngineData
{
    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    protected function normalizeMatchingEngineData(array $data): array
    {
        $engine = $data['engine'] ?? GameEngine::React->value;

        if ($engine !== GameEngine::Matching->value) {
            $data['matching_config'] = null;
        } else {
            $data = $this->normalizeMatchingConfig($data);
        }

        if ($engine !== GameEngine::Emotions->value) {
            $data['emotions_config'] = null;
        } else {
            $data = $this->normalizeEmotionsConfig($data);
        }

        return $data;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function normalizeMatchingConfig(array $data): array
    {
        $config = is_array($data['matching_config'] ?? null)
            ? $data['matching_config']
            : [];

        $rounds = [];

        foreach ($config['rounds'] ?? [] as $round) {
            if (! is_array($round)) {
                continue;
            }

            $center = is_array($round['center'] ?? null) ? $round['center'] : [];
            $choices = [];

            foreach ($round['choices'] ?? [] as $choice) {
                if (! is_array($choice)) {
                    continue;
                }

                $choices[] = $this->normalizeMatchingFace($choice);
            }

            $rounds[] = [
                ...$round,
                'center' => $this->normalizeMatchingFace($center),
                'choices' => $choices,
                'correct_key' => isset($round['correct_key'])
                    ? (string) $round['correct_key']
                    : null,
            ];
        }

        unset($config['items'], $config['total_rounds'], $config['choices_per_round']);

        $data['matching_config'] = [
            ...$config,
            'rounds' => $rounds,
        ];

        return $data;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function normalizeEmotionsConfig(array $data): array
    {
        $config = is_array($data['emotions_config'] ?? null)
            ? $data['emotions_config']
            : [];

        $rounds = [];

        foreach ($config['rounds'] ?? [] as $round) {
            if (! is_array($round)) {
                continue;
            }

            $choices = [];

            foreach ($round['choices'] ?? [] as $choice) {
                if (! is_array($choice)) {
                    continue;
                }

                $choices[] = $this->normalizeEmotionChoice($choice);
            }

            $rounds[] = [
                ...$round,
                'instruction' => isset($round['instruction'])
                    ? trim((string) $round['instruction'])
                    : '',
                'choices' => $choices,
                'correct_key' => isset($round['correct_key'])
                    ? (string) $round['correct_key']
                    : null,
                'voice' => $this->normalizeRoundVoice($round['voice'] ?? null),
            ];
        }

        $data['emotions_config'] = [
            ...$config,
            'rounds' => $rounds,
        ];

        return $data;
    }

    /**
     * @param  array<string, mixed>  $face
     * @return array<string, mixed>
     */
    private function normalizeMatchingFace(array $face): array
    {
        $asset = $face['asset'] ?? null;

        if (is_array($asset)) {
            $asset = $asset[0] ?? null;
        }

        return [
            ...$face,
            'asset' => is_string($asset) ? $asset : null,
        ];
    }

    /**
     * @param  array<string, mixed>  $choice
     * @return array<string, mixed>
     */
    private function normalizeEmotionChoice(array $choice): array
    {
        $asset = $choice['asset'] ?? null;

        if (is_array($asset)) {
            $asset = $asset[0] ?? null;
        }

        $mediaType = (string) ($choice['media_type'] ?? 'image');

        if (! in_array($mediaType, ['image', 'video'], true)) {
            $mediaType = 'image';
        }

        return [
            ...$choice,
            'asset' => is_string($asset) ? $asset : null,
            'media_type' => $mediaType,
        ];
    }

    /**
     * @return array{en: string|null, am: string|null}|null
     */
    private function normalizeRoundVoice(mixed $voice): ?array
    {
        if (! is_array($voice)) {
            return null;
        }

        return [
            'en' => $this->normalizeUploadPath($voice['en'] ?? null),
            'am' => $this->normalizeUploadPath($voice['am'] ?? null),
        ];
    }

    private function normalizeUploadPath(mixed $path): ?string
    {
        if (is_array($path)) {
            $path = $path[0] ?? null;
        }

        return is_string($path) && $path !== '' ? $path : null;
    }
}
