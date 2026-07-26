<?php

namespace App\Models;

use Database\Factories\RegionResultFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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

    protected function casts(): array
    {
        return [
            'coverage' => 'float',
            'color_accuracy' => 'float',
            'passed' => 'boolean',
        ];
    }

    public function check(): BelongsTo
    {
        return $this->belongsTo(GameAttemptCheck::class, 'game_attempt_check_id');
    }

    public function region(): BelongsTo
    {
        return $this->belongsTo(GameRegion::class, 'game_region_id');
    }
}
