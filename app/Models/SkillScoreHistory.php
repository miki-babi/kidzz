<?php

namespace App\Models;

use App\Enums\SkillScoreEventType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property int $game_id
 * @property int|null $game_history_id
 * @property int $skill_id
 * @property SkillScoreEventType $event_type
 * @property int $score_before
 * @property int $score_after
 * @property int $delta
 * @property array<string, mixed>|null $context
 * @property Carbon $occurred_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User|null $user
 * @property-read Game|null $game
 * @property-read GameHistory|null $gameHistory
 * @property-read Skill|null $skill
 */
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

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsTo<Game, $this> */
    public function game(): BelongsTo
    {
        return $this->belongsTo(Game::class);
    }

    /** @return BelongsTo<GameHistory, $this> */
    public function gameHistory(): BelongsTo
    {
        return $this->belongsTo(GameHistory::class);
    }

    /** @return BelongsTo<Skill, $this> */
    public function skill(): BelongsTo
    {
        return $this->belongsTo(Skill::class);
    }
}
