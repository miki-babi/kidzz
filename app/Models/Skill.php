<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string $slug
 * @property string|null $description
 * @property string|null $category
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Collection<int, Score> $scores
 * @property-read Collection<int, OnboardingChoiceScore> $choiceScores
 * @property-read Collection<int, SkillScoreHistory> $scoreHistories
 */
class Skill extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'description',
        'category',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /** @return HasMany<Score, $this> */
    public function scores(): HasMany
    {
        return $this->hasMany(Score::class);
    }

    /** @return HasMany<OnboardingChoiceScore, $this> */
    public function choiceScores(): HasMany
    {
        return $this->hasMany(OnboardingChoiceScore::class);
    }

    /** @return HasMany<SkillScoreHistory, $this> */
    public function scoreHistories(): HasMany
    {
        return $this->hasMany(SkillScoreHistory::class);
    }
}
