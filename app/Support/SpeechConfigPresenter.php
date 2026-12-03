<?php

namespace App\Support;

use Illuminate\Support\Facades\Storage;

class SpeechConfigPresenter
{
    /**
     * @param  array<string, mixed>|null  $config
     * @return array{
     *     instruction: string,
     *     skill: string,
     *     rounds: list<array{
     *         label: string,
     *         intended_text: string,
     *         language: string,
     *         image_url: string|null,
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

            $intendedText = trim((string) ($round['intended_text'] ?? ''));

            if ($intendedText === '') {
                continue;
            }

            $label = trim((string) ($round['label'] ?? ''));

            $rounds[] = [
                'label' => $label !== '' ? $label : $intendedText,
                'intended_text' => $intendedText,
                'language' => VoiceLanguage::normalize($round['language'] ?? null),
                'image_url' => self::resolvePublicUrl($round['image'] ?? null),
                'voice' => VoiceConfigPresenter::resolveLocalizedAudio($round['voice'] ?? null),
            ];
        }

        if ($rounds === []) {
            return null;
        }

        return [
            'instruction' => (string) ($config['instruction'] ?? 'Listen, then say the word'),
            'skill' => (string) ($config['skill'] ?? 'communication'),
            'rounds' => $rounds,
        ];
    }

    /**
     * @param  array<string, mixed>|null  $config
     * @return array{
     *     label: string,
     *     intended_text: string,
     *     language: string,
     *     image_url: string|null,
     *     voice: array{en: string|null, am: string|null}
     * }|null
     */
    public static function roundAt(?array $config, int $index): ?array
    {
        $payload = self::toPlayPayload($config);

        if ($payload === null) {
            return null;
        }

        return $payload['rounds'][$index] ?? null;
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
