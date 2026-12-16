<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $key
 * @property int $version
 */
class ContentVersion extends Model
{
    public const SYNC_CATALOG_KEY = 'sync_catalog';

    protected $fillable = [
        'key',
        'version',
    ];

    protected function casts(): array
    {
        return [
            'version' => 'integer',
        ];
    }

    /**
     * Current version of the sync catalog content bundle. Lazily initialized
     * at 1 — version 0 never exists, so clients can treat any positive
     * since_version as a valid up-to-date marker.
     */
    public static function current(): int
    {
        $row = static::query()->firstOrCreate(
            ['key' => self::SYNC_CATALOG_KEY],
            ['version' => 1],
        );

        return max(1, (int) $row->version);
    }

    /**
     * Bump the sync catalog version. Called whenever synced content
     * (games, skills, onboarding config, audio) changes, including deletions.
     */
    public static function bump(): void
    {
        $row = static::query()->firstOrCreate(
            ['key' => self::SYNC_CATALOG_KEY],
            ['version' => 0],
        );

        $row->increment('version');
    }
}
