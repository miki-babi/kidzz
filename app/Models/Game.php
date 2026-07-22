<?php

namespace App\Models;

use App\Enums\GameEngine;
use App\Enums\GameLevel;
use App\Enums\GameStatus;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

/**
 * @property int $id
 * @property string $name
 * @property string|null $description
 * @property string|null $category
 * @property string $routePath
 * @property GameEngine $engine
 * @property string|null $imagePath
 * @property GameStatus $status
 * @property GameLevel $level
 * @property int|null $min_age
 * @property int|null $max_age
 * @property array<string, mixed>|null $target_skills
 * @property array<string, mixed>|null $skill_awards
 * @property array<string, mixed>|null $hints
 * @property int|null $hint_penalty_threshold
 * @property int|null $retry_penalty_threshold
 * @property int|null $score_regression
 * @property array<string, mixed>|null $skill_regressions
 * @property array<string, mixed>|null $learning_objectives
 * @property array<string, mixed>|null $sensory_characteristics
 * @property array<string, mixed>|null $gameplay
 * @property array<string, mixed>|null $matching_config
 * @property array<string, mixed>|null $emotions_config
 * @property array<string, mixed>|null $voice_config
 * @property-read string|null $thumbnail
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Collection<int, GameScore> $gameScores
 * @property-read Collection<int, GameHistory> $gameHistories
 * @property-read Collection<int, SkillScoreHistory> $skillScoreHistories
 */
class Game extends Model
{
    protected $fillable = [
        'name',
        'description',
        'category',
        'routePath',
        'engine',
        'imagePath',
        'status',
        'level',
        'min_age',
        'max_age',
        'target_skills',
        'skill_awards',
        'hints',
        'hint_penalty_threshold',
        'retry_penalty_threshold',
        'score_regression',
        'skill_regressions',
        'learning_objectives',
        'sensory_characteristics',
        'gameplay',
        'matching_config',
        'emotions_config',
        'voice_config',
    ];

    protected function casts(): array
    {
        return [
            'status' => GameStatus::class,
            'engine' => GameEngine::class,
            'level' => GameLevel::class,
            'min_age' => 'integer',
            'max_age' => 'integer',
            'target_skills' => 'array',
            'skill_awards' => 'array',
            'hints' => 'array',
            'hint_penalty_threshold' => 'integer',
            'retry_penalty_threshold' => 'integer',
            'score_regression' => 'integer',
            'skill_regressions' => 'array',
            'learning_objectives' => 'array',
            'sensory_characteristics' => 'array',
            'gameplay' => 'array',
            'matching_config' => 'array',
            'emotions_config' => 'array',
            'voice_config' => 'array',
        ];
    }

    public function getRouteKeyName(): string
    {
        return 'routePath';
    }

    /**
     * @return Attribute<string|null, never>
     */
    protected function thumbnail(): Attribute
    {
        return Attribute::get(function (): ?string {
            $path = $this->imagePath;

            if ($path === null || $path === '') {
                return null;
            }

            if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
                return $path;
            }

            return Storage::disk('public')->url($path);
        });
    }

    /** @return HasMany<GameScore, $this> */
    public function gameScores(): HasMany
    {
        return $this->hasMany(GameScore::class);
    }

    /** @return HasMany<GameHistory, $this> */
    public function gameHistories(): HasMany
    {
        return $this->hasMany(GameHistory::class);
    }

    /** @return HasMany<SkillScoreHistory, $this> */
    public function skillScoreHistories(): HasMany
    {
        return $this->hasMany(SkillScoreHistory::class);
    }
}
