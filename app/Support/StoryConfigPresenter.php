<?php

namespace App\Support;

use Illuminate\Support\Facades\Storage;

class StoryConfigPresenter
{
    /**
     * @param  array<string, mixed>|null  $config
     * @return array{
     *     pages: list<array{
     *         illustration_url: string|null,
     *         text: array{en: string, am: string},
     *         voice: array{en: string|null, am: string|null}
     *     }>
     * }|null
     */
    public static function toPlayPayload(?array $config): ?array
    {
        if ($config === null || $config === []) {
            return null;
        }

        /** @var list<array<string, mixed>> $rawPages */
        $rawPages = is_array($config['pages'] ?? null) ? $config['pages'] : [];

        if ($rawPages === []) {
            return null;
        }

        $pages = [];

        foreach ($rawPages as $page) {
            if (! is_array($page)) {
                continue;
            }

            $text = is_array($page['text'] ?? null) ? $page['text'] : [];
            $textEn = trim((string) ($text['en'] ?? ''));
            $textAm = trim((string) ($text['am'] ?? ''));
            $illustrationUrl = self::resolvePublicUrl($page['illustration'] ?? null);

            if ($illustrationUrl === null && $textEn === '' && $textAm === '') {
                continue;
            }

            $pages[] = [
                'illustration_url' => $illustrationUrl,
                'text' => [
                    'en' => $textEn,
                    'am' => $textAm,
                ],
                'voice' => VoiceConfigPresenter::resolveLocalizedAudio($page['voice'] ?? null),
            ];
        }

        if ($pages === []) {
            return null;
        }

        return [
            'pages' => $pages,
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
