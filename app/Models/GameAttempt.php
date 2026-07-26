<?php

namespace App\Models;

use App\Enums\GameAttemptStatus;
use Database\Factories\GameAttemptFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class GameAttempt extends Model
{
    /** @use HasFactory<GameAttemptFactory> */
    use HasFactory;

    protected $fillable = [
        'user_id',
        'game_id',
        'game_version_id',
        'game_history_id',
        'status',
        'started_at',
        'ended_at',
        'score',
        'stars',
        'check_count',
        'hint_count',
        'undo_count',
        'redo_count',
        'overall_coverage',
        'overall_color_accuracy',
        'out_of_bounds_percentage',
        'summary_json',
    ];

    protected function casts(): array
    {
        return [
            'status' => GameAttemptStatus::class,
            'started_at' => 'datetime',
            'ended_at' => 'datetime',
            'score' => 'integer',
            'stars' => 'integer',
            'check_count' => 'integer',
            'hint_count' => 'integer',
            'undo_count' => 'integer',
            'redo_count' => 'integer',
            'overall_coverage' => 'float',
            'overall_color_accuracy' => 'float',
            'out_of_bounds_percentage' => 'float',
            'summary_json' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function game(): BelongsTo
    {
        return $this->belongsTo(Game::class);
    }

    public function version(): BelongsTo
    {
        return $this->belongsTo(GameVersion::class, 'game_version_id');
    }

    public function history(): BelongsTo
    {
        return $this->belongsTo(GameHistory::class, 'game_history_id');
    }

    public function checks(): HasMany
    {
        return $this->hasMany(GameAttemptCheck::class);
    }
}
