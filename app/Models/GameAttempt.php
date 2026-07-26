<?php

namespace App\Models;

use App\Enums\GameAttemptStatus;
use Database\Factories\GameAttemptFactory;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property int $game_id
 * @property int $game_version_id
 * @property int|null $game_history_id
 * @property GameAttemptStatus $status
 * @property Carbon|null $started_at
 * @property Carbon|null $ended_at
 * @property int|null $score
 * @property int|null $stars
 * @property int $check_count
 * @property int $hint_count
 * @property int $undo_count
 * @property int $redo_count
 * @property float|null $overall_coverage
 * @property float|null $overall_color_accuracy
 * @property float|null $out_of_bounds_percentage
 * @property array<string, mixed>|null $summary_json
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User|null $user
 * @property-read Game|null $game
 * @property-read GameVersion|null $version
 * @property-read GameHistory|null $history
 * @property-read Collection<int, GameAttemptCheck> $checks
 */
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

    /**
     * @return array<string, string>
     */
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

    /** @return BelongsTo<GameVersion, $this> */
    public function version(): BelongsTo
    {
        return $this->belongsTo(GameVersion::class, 'game_version_id');
    }

    /** @return BelongsTo<GameHistory, $this> */
    public function history(): BelongsTo
    {
        return $this->belongsTo(GameHistory::class, 'game_history_id');
    }

    /** @return HasMany<GameAttemptCheck, $this> */
    public function checks(): HasMany
    {
        return $this->hasMany(GameAttemptCheck::class);
    }
}
