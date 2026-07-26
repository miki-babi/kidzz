<?php

namespace App\Models;

use Database\Factories\GameAttemptCheckFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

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

    public function attempt(): BelongsTo
    {
        return $this->belongsTo(GameAttempt::class, 'game_attempt_id');
    }

    public function regionResults(): HasMany
    {
        return $this->hasMany(RegionResult::class);
    }
}
