<?php

namespace App\Support;

final class VoiceLanguage
{
    public const DEFAULT = 'amh';

    /**
     * @var array<string, string>
     */
    public const MAP = [
        'am' => 'amh',
        'amh' => 'amh',
        'amharic' => 'amh',
        'en' => 'eng',
        'eng' => 'eng',
        'english' => 'eng',
        'om' => 'orm',
        'orm' => 'orm',
        'oromo' => 'orm',
        'ti' => 'tir',
        'tir' => 'tir',
        'tig' => 'tir',
        'tigrinya' => 'tir',
        'tigrigna' => 'tir',
    ];

    /**
     * @return list<string>
     */
    public static function codes(): array
    {
        return ['amh', 'eng', 'orm', 'tir'];
    }

    public static function normalize(?string $language): string
    {
        $key = strtolower(trim((string) $language));

        if ($key === '') {
            return self::DEFAULT;
        }

        return self::MAP[$key] ?? $key;
    }
}
