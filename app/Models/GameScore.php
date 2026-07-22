<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property int $game_id
 * @property int $score
 * @property bool $hint_used
 * @property int $hint_count
 * @property int $retry_count
 * @property int $regression_applied
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User|null $user
 * @property-read Game|null $game
 */
class GameScore extends Model
{
    protected $fillable = [
        'user_id',
        'game_id',
        'score',
        'hint_used',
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
            'score' => 'integer',
            'hint_used' => 'boolean',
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
}
