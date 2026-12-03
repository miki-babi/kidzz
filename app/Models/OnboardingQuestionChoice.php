<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OnboardingQuestionChoice extends Model
{
    protected $fillable = [
        'question_id',
        'label',
        'value',
        'order',
        'is_provisional',
    ];

    protected function casts(): array
    {
        return [
            'order' => 'integer',
            'is_provisional' => 'boolean',
        ];
    }

    public function question(): BelongsTo
    {
        return $this->belongsTo(OnboardingQuestion::class, 'question_id');
    }

    /**
     * @return HasMany<OnboardingChoiceScore, $this>
     */
    public function choiceScores(): HasMany
    {
        return $this->hasMany(OnboardingChoiceScore::class, 'choice_id');
    }
}
