<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property int $question_id
 * @property int|null $choice_id
 * @property string|null $value
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User|null $user
 * @property-read OnboardingQuestion|null $question
 * @property-read OnboardingQuestionChoice|null $choice
 */
class OnboardingAnswer extends Model
{
    protected $fillable = [
        'user_id',
        'question_id',
        'choice_id',
        'value',
    ];

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsTo<OnboardingQuestion, $this> */
    public function question(): BelongsTo
    {
        return $this->belongsTo(OnboardingQuestion::class, 'question_id');
    }

    /** @return BelongsTo<OnboardingQuestionChoice, $this> */
    public function choice(): BelongsTo
    {
        return $this->belongsTo(OnboardingQuestionChoice::class, 'choice_id');
    }
}
