<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Laravel\Sanctum\HasApiTokens;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property string|null $google_id
 * @property Carbon|null $email_verified_at
 * @property string|null $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property int $continue_cycles_since_rerank
 * @property list<int>|null $game_queue_snapshot
 * @property string|null $device_id
 * @property bool $is_guest
 */
#[Fillable([
    'name',
    'email',
    'google_id',
    'password',
    'onboarded',
    'is_admin',
    'continue_cycles_since_rerank',
    'game_queue_snapshot',
    'device_id',
    'is_guest',
])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'onboarded' => 'boolean',
            'is_admin' => 'boolean',
            'continue_cycles_since_rerank' => 'integer',
            'game_queue_snapshot' => 'array',
            'is_guest' => 'boolean',
        ];
    }

    public function userProfile(): HasMany
    {
        return $this->hasMany(UserProfile::class);
    }

    public function diagnoses(): HasMany
    {
        return $this->hasMany(Diagnosis::class);
    }

    public function paymentTrackings(): HasMany
    {
        return $this->hasMany(PaymentTracking::class);
    }

    public function scores(): HasMany
    {
        return $this->hasMany(Score::class);
    }

    public function onboardingAnswers(): HasMany
    {
        return $this->hasMany(OnboardingAnswer::class);
    }

    public function gameQueues(): HasMany
    {
        return $this->hasMany(UserGameQueue::class);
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

    public function parentalControl(): HasOne
    {
        return $this->hasOne(ParentalControl::class);
    }

    public function createdGameVersions(): HasMany
    {
        return $this->hasMany(GameVersion::class, 'created_by');
    }

    public function gameAttempts(): HasMany
    {
        return $this->hasMany(GameAttempt::class);
    }

    public function isAdmin(): bool
    {
        return $this->is_admin;
    }
}
