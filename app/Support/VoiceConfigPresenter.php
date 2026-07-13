<?php

namespace App\Support;

use Illuminate\Support\Facades\Storage;

class VoiceConfigPresenter
{
    /**
     * @param  array<string, mixed>|null  $config
     * @return array{
     *     instruction: array{en: string|null, am: string|null},
     *     success: array{en: string|null, am: string|null},
     *     prompts: array<string, array{en: string|null, am: string|null}>
     * }
     */
    public static function toPlayPayload(?array $config): array
    {
        $empty = self::emptyLocalized();

        if ($config === null || $config === []) {
            return [
                'instruction' => $empty,
                'success' => $empty,
                'prompts' => [],
            ];
        }

        $prompts = [];

        foreach ($config['prompts'] ?? [] as $prompt) {
            if (! is_array($prompt)) {
                continue;
            }

            $key = trim((string) ($prompt['key'] ?? ''));

            if ($key === '') {
                continue;
            }

            $localized = self::resolvePromptAudio($prompt['file'] ?? null);

            if ($localized['en'] === null && $localized['am'] === null) {
                continue;
            }

            $prompts[$key] = $localized;
        }

        return [
            'instruction' => self::resolveLocalizedAudio($config['instruction'] ?? null),
            'success' => self::resolveLocalizedAudio($config['success'] ?? null),
            'prompts' => $prompts,
        ];
    }

    /**
     * Letter/prompt clips are language-agnostic: one pronunciation per key.
     * A single upload is mirrored to both locales so UI language does not mute them.
     *
     * @return array{en: string|null, am: string|null}
     */
    public static function resolvePromptAudio(mixed $value): array
    {
        if ($value === null || $value === '' || $value === []) {
            return self::emptyLocalized();
        }

        if (is_string($value) || self::isUploadPathList($value)) {
            $url = self::resolveAudioUrl($value);

            return [
                'en' => $url,
                'am' => $url,
            ];
        }

        // Still accept {en, am} if only one side is filled (legacy bilingual prompts).
        $localized = self::resolveLocalizedAudio($value);

        if ($localized['en'] !== null && $localized['am'] === null) {
            $localized['am'] = $localized['en'];
        }

        if ($localized['am'] !== null && $localized['en'] === null) {
            $localized['en'] = $localized['am'];
        }

        return $localized;
    }

    /**
     * Resolve a single path string, Filament upload array, or {en, am} pair to public URLs.
     *
     * @return array{en: string|null, am: string|null}
     */
    public static function resolveLocalizedAudio(mixed $value): array
    {
        if ($value === null || $value === '' || $value === []) {
            return self::emptyLocalized();
        }

        // Legacy: single path or single-item upload array without language keys.
        if (is_string($value) || self::isUploadPathList($value)) {
            $url = self::resolveAudioUrl($value);

            return [
                'en' => $url,
                'am' => null,
            ];
        }

        if (! is_array($value)) {
            return self::emptyLocalized();
        }

        return [
            'en' => self::resolveAudioUrl($value['en'] ?? null),
            'am' => self::resolveAudioUrl($value['am'] ?? null),
        ];
    }

    /**
     * @return array{en: null, am: null}
     */
    public static function emptyLocalized(): array
    {
        return [
            'en' => null,
            'am' => null,
        ];
    }

    /**
     * @param  array<mixed>  $value
     */
    private static function isUploadPathList(mixed $value): bool
    {
        if (! is_array($value) || $value === []) {
            return false;
        }

        if (array_key_exists('en', $value) || array_key_exists('am', $value)) {
            return false;
        }

        return array_is_list($value);
    }

    private static function resolveAudioUrl(mixed $path): ?string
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
