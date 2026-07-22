<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $question_id
 * @property string $label
 * @property string $value
 * @property int $order
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read OnboardingQuestion|null $question
 * @property-read Collection<int, OnboardingChoiceScore> $choiceScores
 */
class OnboardingQuestionChoice extends Model
{
    protected $fillable = [
        'question_id',
        'label',
        'value',
        'order',
    ];

    protected function casts(): array
    {
        return [
            'order' => 'integer',
        ];
    }

    /** @return BelongsTo<OnboardingQuestion, $this> */
    public function question(): BelongsTo
    {
        return $this->belongsTo(OnboardingQuestion::class, 'question_id');
    }

    /** @return HasMany<OnboardingChoiceScore, $this> */
    public function choiceScores(): HasMany
    {
        return $this->hasMany(OnboardingChoiceScore::class, 'choice_id');
    }
}
