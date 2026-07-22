<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property int $game_id
 * @property int|null $game_score_id
 * @property Carbon $played_at
 * @property int $duration
 * @property int $session_score
 * @property int $hint_count
 * @property int $retry_count
 * @property int $regression_applied
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User|null $user
 * @property-read Game|null $game
 * @property-read GameScore|null $gameScore
 * @property-read Collection<int, SkillScoreHistory> $skillScoreHistories
 */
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

    /** @return BelongsTo<GameScore, $this> */
    public function gameScore(): BelongsTo
    {
        return $this->belongsTo(GameScore::class);
    }

    /** @return HasMany<SkillScoreHistory, $this> */
    public function skillScoreHistories(): HasMany
    {
        return $this->hasMany(SkillScoreHistory::class);
    }
}
