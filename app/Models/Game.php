<?php

namespace App\Models;

use App\Enums\GameEngine;
use App\Enums\GameLevel;
use App\Enums\GameStatus;
use App\Enums\GameVersionState;
use Database\Factories\GameFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Facades\Storage;

class Game extends Model
{
    /** @use HasFactory<GameFactory> */
    use HasFactory;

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
        'created_by',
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

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function versions(): HasMany
    {
        return $this->hasMany(GameVersion::class);
    }

    public function regions(): HasManyThrough
    {
        return $this->hasManyThrough(GameRegion::class, GameVersion::class);
    }

    public function attempts(): HasMany
    {
        return $this->hasMany(GameAttempt::class);
    }

    public function publishedVersion(): HasOne
    {
        return $this->hasOne(GameVersion::class)
            ->ofMany(
                ['version' => 'max'],
                function (Builder $query): void {
                    $query->published();
                },
            );
    }

    public function draftVersion(): HasOne
    {
        return $this->hasOne(GameVersion::class)
            ->ofMany(
                ['version' => 'max'],
                fn ($query) => $query->where('state', GameVersionState::Draft),
            );
    }

    /**
     * @param  Builder<Game>  $query
     * @return Builder<Game>
     */
    public function scopePlayable(Builder $query): Builder
    {
        return $query
            ->where('status', GameStatus::Active)
            ->where(function (Builder $query): void {
                $query
                    ->where(function (Builder $query): void {
                        $query
                            ->whereNotIn('engine', [
                                GameEngine::Shading,
                                GameEngine::Tracing,
                            ])
                            ->orWhereNull('engine');
                    })
                    ->orWhereHas('publishedVersion');
            });
    }

    public function gameScores(): HasMany
    {
        return $this->hasMany(GameScore::class);
    }

    public function gameHistories(): HasMany
    {
        return $this->hasMany(GameHistory::class);
    }

    public function skillScoreHistories(): HasMany
    {
        return $this->hasMany(SkillScoreHistory::class);
    }
}
