<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Collection;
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
 * @property bool $onboarded
 * @property bool $is_admin
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Collection<int, UserProfile> $userProfile
 * @property-read Collection<int, Diagnosis> $diagnoses
 * @property-read Collection<int, PaymentTracking> $paymentTrackings
 * @property-read Collection<int, Score> $scores
 * @property-read Collection<int, OnboardingAnswer> $onboardingAnswers
 * @property-read Collection<int, UserGameQueue> $gameQueues
 * @property-read Collection<int, GameScore> $gameScores
 * @property-read Collection<int, GameHistory> $gameHistories
 * @property-read Collection<int, SkillScoreHistory> $skillScoreHistories
 * @property-read ParentalControl|null $parentalControl
 */
#[Fillable(['name', 'email', 'google_id', 'password', 'onboarded', 'is_admin'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements FilamentUser, PasskeyUser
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
        ];
    }

    public function canAccessPanel(Panel $panel): bool
    {
        return $this->is_admin;
    }

    /** @return HasMany<UserProfile, $this> */
    public function userProfile(): HasMany
    {
        return $this->hasMany(UserProfile::class);
    }

    /** @return HasMany<Diagnosis, $this> */
    public function diagnoses(): HasMany
    {
        return $this->hasMany(Diagnosis::class);
    }

    /** @return HasMany<PaymentTracking, $this> */
    public function paymentTrackings(): HasMany
    {
        return $this->hasMany(PaymentTracking::class);
    }

    /** @return HasMany<Score, $this> */
    public function scores(): HasMany
    {
        return $this->hasMany(Score::class);
    }

    /** @return HasMany<OnboardingAnswer, $this> */
    public function onboardingAnswers(): HasMany
    {
        return $this->hasMany(OnboardingAnswer::class);
    }

    /** @return HasMany<UserGameQueue, $this> */
    public function gameQueues(): HasMany
    {
        return $this->hasMany(UserGameQueue::class);
    }

    /** @return HasMany<GameScore, $this> */
    public function gameScores(): HasMany
    {
        return $this->hasMany(GameScore::class);
    }

    /** @return HasMany<GameHistory, $this> */
    public function gameHistories(): HasMany
    {
        return $this->hasMany(GameHistory::class);
    }

    /** @return HasMany<SkillScoreHistory, $this> */
    public function skillScoreHistories(): HasMany
    {
        return $this->hasMany(SkillScoreHistory::class);
    }

    /** @return HasOne<ParentalControl, $this> */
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
