<?php

namespace App\Models;

use App\Enums\OnboardingQuestionType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property OnboardingQuestionType|null $type
 */
class OnboardingQuestion extends Model
{
    protected $fillable = [
        'step_id',
        'title',
        'question',
        'type',
        'domain',
        'is_required',
        'order',
        'placeholder',
        'default_choice_id',
        'profile_key',
        'visibility_rule',
        'affects_scoring',
    ];

    protected function casts(): array
    {
        return [
            'step_id' => 'integer',
            'type' => OnboardingQuestionType::class,
            'is_required' => 'boolean',
            'order' => 'integer',
            'default_choice_id' => 'integer',
            'visibility_rule' => 'array',
            'affects_scoring' => 'boolean',
        ];
    }

    public function defaultChoice(): BelongsTo
    {
        return $this->belongsTo(OnboardingQuestionChoice::class, 'default_choice_id');
    }

    /**
     * @return HasMany<OnboardingQuestionChoice, $this>
     */
    public function choices(): HasMany
    {
        return $this->hasMany(OnboardingQuestionChoice::class, 'question_id')->orderBy('order');
    }

    public function answers(): HasMany
    {
        return $this->hasMany(OnboardingAnswer::class, 'question_id');
    }
}
