<?php

namespace App\Support;

use App\Models\AppAudioSetting;
use Illuminate\Support\Facades\Storage;

class AudioConfigPresenter
{
    /**
     * @return array{
     *     background_music: array{url: string|null},
     *     encouragement: array{
     *         correct: list<array{key: string, en: string|null, am: string|null}>,
     *         wrong: list<array{key: string, en: string|null, am: string|null}>
     *     }
     * }
     */
    public static function toApiPayload(?AppAudioSetting $settings = null): array
    {
        $settings ??= AppAudioSetting::query()->first();

        return [
            'background_music' => [
                'url' => self::resolveAudioUrl($settings?->background_music),
            ],
            'encouragement' => [
                'correct' => self::mapClips($settings?->encouragement_correct ?? []),
                'wrong' => self::mapClips($settings?->encouragement_wrong ?? []),
            ],
        ];
    }

    /**
     * @param  list<mixed>|null  $clips
     * @return list<array{key: string, en: string|null, am: string|null}>
     */
    private static function mapClips(?array $clips): array
    {
        if (! is_array($clips) || $clips === []) {
            return [];
        }

        $mapped = [];

        foreach ($clips as $clip) {
            if (! is_array($clip)) {
                continue;
            }

            $key = trim((string) ($clip['key'] ?? ''));

            if ($key === '') {
                continue;
            }

            $mapped[] = [
                'key' => $key,
                'en' => self::resolveAudioUrl($clip['en'] ?? null),
                'am' => self::resolveAudioUrl($clip['am'] ?? null),
            ];
        }

        return $mapped;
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
