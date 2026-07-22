<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string|null $child_name
 * @property int|null $age
 * @property string|null $gender
 * @property string|null $evaluated_status
 * @property string|null $speech_level
 * @property array<string, mixed>|null $diagnosed_conditions
 * @property array<string, mixed>|null $speaking_skills
 * @property array<string, mixed>|null $understanding_language
 * @property array<string, mixed>|null $recognition_skills
 * @property array<string, mixed>|null $understanding_concepts
 * @property array<string, mixed>|null $thinking_skills
 * @property array<string, mixed>|null $social_play_skills
 * @property array<string, mixed>|null $interests
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User|null $user
 * @property-read Collection<int, Diagnosis> $diagnoses
 */
class UserProfile extends Model
{
    protected $fillable = [
        'user_id',
        'child_name',
        'age',
        'gender',
        'evaluated_status',
        'speech_level',
        'diagnosed_conditions',
        'speaking_skills',
        'understanding_language',
        'recognition_skills',
        'understanding_concepts',
        'thinking_skills',
        'social_play_skills',
        'interests',
    ];

    protected $casts = [
        'diagnosed_conditions' => 'array',
        'speaking_skills' => 'array',
        'understanding_language' => 'array',
        'recognition_skills' => 'array',
        'understanding_concepts' => 'array',
        'thinking_skills' => 'array',
        'social_play_skills' => 'array',
        'interests' => 'array',
    ];

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return HasMany<Diagnosis, $this> */
    public function diagnoses(): HasMany
    {
        return $this->hasMany(Diagnosis::class, 'user_id', 'user_id');
    }
}
