<?php

namespace App\Models;

use App\Enums\OnboardingQuestionType;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $step_id
 * @property string $question
 * @property OnboardingQuestionType $type
 * @property bool $is_required
 * @property int $order
 * @property string|null $placeholder
 * @property int|null $default_choice_id
 * @property string|null $profile_key
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read OnboardingQuestionChoice|null $defaultChoice
 * @property-read Collection<int, OnboardingQuestionChoice> $choices
 * @property-read Collection<int, OnboardingAnswer> $answers
 */
class OnboardingQuestion extends Model
{
    protected $fillable = [
        'step_id',
        'question',
        'type',
        'is_required',
        'order',
        'placeholder',
        'default_choice_id',
        'profile_key',
    ];

    protected function casts(): array
    {
        return [
            'step_id' => 'integer',
            'type' => OnboardingQuestionType::class,
            'is_required' => 'boolean',
            'order' => 'integer',
            'default_choice_id' => 'integer',
        ];
    }

    /** @return BelongsTo<OnboardingQuestionChoice, $this> */
    public function defaultChoice(): BelongsTo
    {
        return $this->belongsTo(OnboardingQuestionChoice::class, 'default_choice_id');
    }

    /** @return HasMany<OnboardingQuestionChoice, $this> */
    public function choices(): HasMany
    {
        return $this->hasMany(OnboardingQuestionChoice::class, 'question_id')->orderBy('order');
    }

    /** @return HasMany<OnboardingAnswer, $this> */
    public function answers(): HasMany
    {
        return $this->hasMany(OnboardingAnswer::class, 'question_id');
    }
}
