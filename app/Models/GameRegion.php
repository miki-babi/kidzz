<?php

namespace App\Models;

use Database\Factories\GameRegionFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use LogicException;

class GameRegion extends Model
{
    /** @use HasFactory<GameRegionFactory> */
    use HasFactory;

    protected $fillable = [
        'game_version_id',
        'key',
        'name',
        'mask_color',
        'target_color',
        'required',
        'required_coverage',
        'color_tolerance',
        'hint',
        'points',
        'sort_order',
        'pixel_count',
        'bounds_json',
    ];

    protected static function booted(): void
    {
        $assertDraft = function (GameRegion $region): void {
            $version = $region->gameVersion()->first();

            if ($version?->isPublished()) {
                throw new LogicException(
                    'Regions on a published game version are immutable.',
                );
            }
        };

        static::updating($assertDraft);
        static::deleting($assertDraft);
    }

    protected function casts(): array
    {
        return [
            'required' => 'boolean',
            'required_coverage' => 'float',
            'color_tolerance' => 'integer',
            'points' => 'integer',
            'sort_order' => 'integer',
            'pixel_count' => 'integer',
            'bounds_json' => 'array',
        ];
    }

    public function gameVersion(): BelongsTo
    {
        return $this->belongsTo(GameVersion::class, 'game_version_id');
    }

    public function regionResults(): HasMany
    {
        return $this->hasMany(RegionResult::class);
    }
}
