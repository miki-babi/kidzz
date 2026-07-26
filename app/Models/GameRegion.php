<?php

namespace App\Models;

use Database\Factories\GameRegionFactory;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use LogicException;

/**
 * @property int $id
 * @property int $game_version_id
 * @property string $key
 * @property string $name
 * @property string $mask_color
 * @property string $target_color
 * @property bool $required
 * @property float $required_coverage
 * @property int $color_tolerance
 * @property string|null $hint
 * @property int $points
 * @property int $sort_order
 * @property int|null $pixel_count
 * @property array<string, mixed>|null $bounds_json
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read GameVersion|null $gameVersion
 * @property-read Collection<int, RegionResult> $regionResults
 */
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

    /**
     * @return array<string, string>
     */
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

    /** @return BelongsTo<GameVersion, $this> */
    public function gameVersion(): BelongsTo
    {
        return $this->belongsTo(GameVersion::class, 'game_version_id');
    }

    /** @return HasMany<RegionResult, $this> */
    public function regionResults(): HasMany
    {
        return $this->hasMany(RegionResult::class);
    }
}
