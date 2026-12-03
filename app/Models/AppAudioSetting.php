<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string|null $background_music
 * @property list<array{key?: string, en?: mixed, am?: mixed}>|null $encouragement_correct
 * @property list<array{key?: string, en?: mixed, am?: mixed}>|null $encouragement_wrong
 */
class AppAudioSetting extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = [
        'background_music',
        'encouragement_correct',
        'encouragement_wrong',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'encouragement_correct' => 'array',
            'encouragement_wrong' => 'array',
        ];
    }

    public static function current(): self
    {
        $existing = static::query()->first();

        if ($existing !== null) {
            return $existing;
        }

        return static::query()->create([
            'background_music' => null,
            'encouragement_correct' => [],
            'encouragement_wrong' => [],
        ]);
    }
}
