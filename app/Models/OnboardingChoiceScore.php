<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $choice_id
 * @property int $skill_id
 * @property int $score
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read OnboardingQuestionChoice|null $choice
 * @property-read Skill|null $skill
 */
class OnboardingChoiceScore extends Model
{
    protected $fillable = [
        'choice_id',
        'skill_id',
        'score',
    ];

    protected function casts(): array
    {
        return [
            'score' => 'integer',
        ];
    }

    /** @return BelongsTo<OnboardingQuestionChoice, $this> */
    public function choice(): BelongsTo
    {
        return $this->belongsTo(OnboardingQuestionChoice::class, 'choice_id');
    }

    /** @return BelongsTo<Skill, $this> */
    public function skill(): BelongsTo
    {
        return $this->belongsTo(Skill::class);
    }
}
