<?php

namespace App\Support;

use Illuminate\Support\Facades\Storage;

class EmotionsConfigPresenter
{
    /**
     * @param  array<string, mixed>|null  $config
     * @return array{
     *     instruction: string,
     *     skill: string,
     *     rounds: list<array{
     *         instruction: string,
     *         choices: list<array{key: string, label: string, asset_url: string|null, media_type: 'image'|'video'}>,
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

            $instruction = trim((string) ($round['instruction'] ?? ''));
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
                    'asset_url' => self::resolvePublicUrl($choice['asset'] ?? null),
                    'media_type' => self::resolveMediaType($choice['media_type'] ?? null),
                ];
            }

            if ($instruction === '' || count($choices) < 2 || $correctKey === '') {
                continue;
            }

            $choiceKeys = array_column($choices, 'key');

            if (! in_array($correctKey, $choiceKeys, true)) {
                continue;
            }

            $rounds[] = [
                'instruction' => $instruction,
                'choices' => $choices,
                'correct_key' => $correctKey,
                'voice' => VoiceConfigPresenter::resolveLocalizedAudio($round['voice'] ?? null),
            ];
        }

        if ($rounds === []) {
            return null;
        }

        return [
            'instruction' => (string) ($config['instruction'] ?? 'Tap the correct face'),
            'skill' => (string) ($config['skill'] ?? 'communication'),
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

    /**
     * @return 'image'|'video'
     */
    private static function resolveMediaType(mixed $mediaType): string
    {
        if ($mediaType === 'video') {
            return 'video';
        }

        return 'image';
    }
}
