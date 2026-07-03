<?php

namespace App\Models;

use App\Enums\SkillScoreEventType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SkillScoreHistory extends Model
{
    protected $fillable = [
        'user_id',
        'game_id',
        'game_history_id',
        'skill_id',
        'event_type',
        'score_before',
        'score_after',
        'delta',
        'context',
        'occurred_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'event_type' => SkillScoreEventType::class,
            'score_before' => 'integer',
            'score_after' => 'integer',
            'delta' => 'integer',
            'context' => 'array',
            'occurred_at' => 'datetime',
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

    public function gameHistory(): BelongsTo
    {
        return $this->belongsTo(GameHistory::class);
    }

    public function skill(): BelongsTo
    {
        return $this->belongsTo(Skill::class);
    }
}
