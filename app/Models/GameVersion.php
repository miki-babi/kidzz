<?php

namespace App\Models;

use App\Enums\GameVersionState;
use Database\Factories\GameVersionFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use LogicException;

/**
 * @property int $id
 * @property int $game_id
 * @property int $version
 * @property GameVersionState $state
 * @property int $revision
 * @property int|null $width
 * @property int|null $height
 * @property string|null $original_artwork_path
 * @property string|null $preview_artwork_path
 * @property string|null $thumbnail_path
 * @property string|null $mask_path
 * @property array<string, mixed>|null $editor_state
 * @property array<string, mixed>|null $settings
 * @property array<string, mixed>|null $rewards
 * @property array<string, mixed>|null $definition_json
 * @property string|null $difficulty_score
 * @property int|null $difficulty_level
 * @property int|null $created_by
 * @property Carbon|null $published_at
 * @property-read Game|null $game
 * @property-read User|null $creator
 * @property-read Collection<int, GameRegion> $regions
 * @property-read Collection<int, GameAttempt> $attempts
 */
class GameVersion extends Model
{
    /** @use HasFactory<GameVersionFactory> */
    use HasFactory;

    protected $fillable = [
        'game_id',
        'version',
        'state',
        'revision',
        'width',
        'height',
        'original_artwork_path',
        'preview_artwork_path',
        'thumbnail_path',
        'mask_path',
        'editor_state',
        'settings',
        'rewards',
        'definition_json',
        'difficulty_score',
        'difficulty_level',
        'created_by',
        'published_at',
    ];

    protected static function booted(): void
    {
        static::updating(function (GameVersion $version): void {
            if (
                $version->getRawOriginal('state')
                === GameVersionState::Published->value
            ) {
                throw new LogicException(
                    'Published game versions are immutable. Create a new draft instead.',
                );
            }
        });

        static::deleting(function (GameVersion $version): void {
            if ($version->isPublished()) {
                throw new LogicException(
                    'Published game versions may not be deleted.',
                );
            }
        });
    }

    protected function casts(): array
    {
        return [
            'state' => GameVersionState::class,
            'revision' => 'integer',
            'version' => 'integer',
            'width' => 'integer',
            'height' => 'integer',
            'editor_state' => 'array',
            'settings' => 'array',
            'rewards' => 'array',
            'definition_json' => 'array',
            'difficulty_score' => 'decimal:2',
            'difficulty_level' => 'integer',
            'published_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<Game, $this> */
    public function game(): BelongsTo
    {
        return $this->belongsTo(Game::class);
    }

    /** @return BelongsTo<User, $this> */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** @return HasMany<GameRegion, $this> */
    public function regions(): HasMany
    {
        return $this->hasMany(GameRegion::class)->orderBy('sort_order');
    }

    /** @return HasMany<GameAttempt, $this> */
    public function attempts(): HasMany
    {
        return $this->hasMany(GameAttempt::class);
    }

    /**
     * @param  Builder<GameVersion>  $query
     * @return Builder<GameVersion>
     */
    public function scopeDraft(Builder $query): Builder
    {
        return $query->where('state', GameVersionState::Draft);
    }

    /**
     * @param  Builder<GameVersion>  $query
     * @return Builder<GameVersion>
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('state', GameVersionState::Published);
    }

    public function isDraft(): bool
    {
        return $this->state === GameVersionState::Draft;
    }

    public function isPublished(): bool
    {
        return $this->state === GameVersionState::Published;
    }
}
