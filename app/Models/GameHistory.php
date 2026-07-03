<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class GameHistory extends Model
{
    protected $fillable = [
        'user_id',
        'game_id',
        'game_score_id',
        'played_at',
        'duration',
        'session_score',
        'hint_count',
        'retry_count',
        'regression_applied',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'played_at' => 'datetime',
            'duration' => 'integer',
            'session_score' => 'integer',
            'hint_count' => 'integer',
            'retry_count' => 'integer',
            'regression_applied' => 'integer',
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

    public function gameScore(): BelongsTo
    {
        return $this->belongsTo(GameScore::class);
    }

    public function skillScoreHistories(): HasMany
    {
        return $this->hasMany(SkillScoreHistory::class);
    }
}
