<?php

namespace App\Models;

use Database\Factories\GameAttemptCheckFactory;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $game_attempt_id
 * @property string $idempotency_token
 * @property int $sequence
 * @property int $score
 * @property int $stars
 * @property bool $completed
 * @property float $overall_coverage
 * @property float $overall_color_accuracy
 * @property float $out_of_bounds_percentage
 * @property array<string, mixed>|null $response_json
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read GameAttempt|null $attempt
 * @property-read Collection<int, RegionResult> $regionResults
 */
class GameAttemptCheck extends Model
{
    /** @use HasFactory<GameAttemptCheckFactory> */
    use HasFactory;

    protected $fillable = [
        'game_attempt_id',
        'idempotency_token',
        'sequence',
        'score',
        'stars',
        'completed',
        'overall_coverage',
        'overall_color_accuracy',
        'out_of_bounds_percentage',
        'response_json',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sequence' => 'integer',
            'score' => 'integer',
            'stars' => 'integer',
            'completed' => 'boolean',
            'overall_coverage' => 'float',
            'overall_color_accuracy' => 'float',
            'out_of_bounds_percentage' => 'float',
            'response_json' => 'array',
        ];
    }

    /** @return BelongsTo<GameAttempt, $this> */
    public function attempt(): BelongsTo
    {
        return $this->belongsTo(GameAttempt::class, 'game_attempt_id');
    }

    /** @return HasMany<RegionResult, $this> */
    public function regionResults(): HasMany
    {
        return $this->hasMany(RegionResult::class);
    }
}
