<?php

namespace App\Support;

use Illuminate\Support\Facades\Storage;

class MatchingConfigPresenter
{
    /**
     * @param  array<string, mixed>|null  $config
     * @return array{
     *     instruction: string,
     *     skill: string,
     *     rounds: list<array{
     *         center: array{label: string, type: string, color: string|null, asset_url: string|null},
     *         choices: list<array{key: string, label: string, type: string, color: string|null, asset_url: string|null}>,
     *         correct_key: string,
     *         voice: array{en: string|null, am: string|null}
     *     }>
     * }|null
     */
    public static function toPlayPayload(?array $config): ?array
    {
        if ($config === null || $config === []) {
            return null;
        }

        /** @var list<array<string, mixed>> $rawRounds */
        $rawRounds = is_array($config['rounds'] ?? null) ? $config['rounds'] : [];

        if ($rawRounds === []) {
            return null;
        }

        $rounds = [];

        foreach ($rawRounds as $round) {
            if (! is_array($round)) {
                continue;
            }

            $center = is_array($round['center'] ?? null) ? $round['center'] : [];
            $correctKey = (string) ($round['correct_key'] ?? '');
            $choices = [];

            foreach ($round['choices'] ?? [] as $choice) {
                if (! is_array($choice)) {
                    continue;
                }

                $key = (string) ($choice['key'] ?? '');

                if ($key === '') {
                    continue;
                }

                $choices[] = [
                    'key' => $key,
                    'label' => (string) ($choice['label'] ?? $key),
                    'type' => (string) ($choice['type'] ?? 'image'),
                    'color' => isset($choice['color']) ? (string) $choice['color'] : null,
                    'asset_url' => self::resolvePublicUrl($choice['asset'] ?? null),
                ];
            }

            if ($choices === [] || $correctKey === '') {
                continue;
            }

            $choiceKeys = array_column($choices, 'key');

            if (! in_array($correctKey, $choiceKeys, true)) {
                continue;
            }

            $rounds[] = [
                'center' => [
                    'label' => (string) ($center['label'] ?? 'Match'),
                    'type' => (string) ($center['type'] ?? 'image'),
                    'color' => isset($center['color']) ? (string) $center['color'] : null,
                    'asset_url' => self::resolvePublicUrl($center['asset'] ?? null),
                ],
                'choices' => $choices,
                'correct_key' => $correctKey,
                'voice' => VoiceConfigPresenter::resolveLocalizedAudio($round['voice'] ?? null),
            ];
        }

        if ($rounds === []) {
            return null;
        }

        return [
            'instruction' => (string) ($config['instruction'] ?? 'Drag the matching piece'),
            'skill' => (string) ($config['skill'] ?? 'matching'),
            'rounds' => $rounds,
        ];
    }

    private static function resolvePublicUrl(mixed $path): ?string
    {
        if (is_array($path)) {
            $path = $path[0] ?? null;
        }

        if (! is_string($path) || $path === '') {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }

        return Storage::disk('public')->url($path);
    }
}
