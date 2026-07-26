<?php

namespace App\Models;

use Database\Factories\RegionResultFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $game_attempt_check_id
 * @property int|null $game_region_id
 * @property string $region_key
 * @property float $coverage
 * @property float $color_accuracy
 * @property bool $passed
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read GameAttemptCheck|null $check
 * @property-read GameRegion|null $region
 */
class RegionResult extends Model
{
    /** @use HasFactory<RegionResultFactory> */
    use HasFactory;

    protected $fillable = [
        'game_attempt_check_id',
        'game_region_id',
        'region_key',
        'coverage',
        'color_accuracy',
        'passed',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'coverage' => 'float',
            'color_accuracy' => 'float',
            'passed' => 'boolean',
        ];
    }

    /** @return BelongsTo<GameAttemptCheck, $this> */
    public function check(): BelongsTo
    {
        return $this->belongsTo(GameAttemptCheck::class, 'game_attempt_check_id');
    }

    /** @return BelongsTo<GameRegion, $this> */
    public function region(): BelongsTo
    {
        return $this->belongsTo(GameRegion::class, 'game_region_id');
    }
}
