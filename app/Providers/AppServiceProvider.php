<?php

namespace App\Providers;

use App\Contracts\SpeechToText;
use App\Models\AppAudioSetting;
use App\Models\ContentVersion;
use App\Models\Game;
use App\Models\GameVersion;
use App\Models\OnboardingChoiceScore;
use App\Models\OnboardingQuestion;
use App\Models\OnboardingQuestionChoice;
use App\Models\Skill;
use App\Services\HasabApiClient;
use App\Services\HasabSpeechToText;
use Axumoss\HasabAi\ApiClient;
use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * @var array<class-string, class-string>
     */
    public array $singletons = [
        SpeechToText::class => HasabSpeechToText::class,
    ];

    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(ApiClient::class, fn (): HasabApiClient => new HasabApiClient);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        JsonResource::withoutWrapping();

        $this->configureDefaults();
        $this->configureRateLimiting();
        $this->configureContentVersioning();
    }

    /**
     * Bump the sync catalog content version whenever synced content changes,
     * including deletions. Clients diff by version to refresh their cache.
     */
    protected function configureContentVersioning(): void
    {
        $contentModels = [
            Game::class,
            GameVersion::class,
            Skill::class,
            OnboardingQuestion::class,
            OnboardingQuestionChoice::class,
            OnboardingChoiceScore::class,
            AppAudioSetting::class,
        ];

        foreach ($contentModels as $model) {
            $model::saved(static fn () => ContentVersion::bump());
            $model::deleted(static fn () => ContentVersion::bump());
        }
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }

    protected function configureRateLimiting(): void
    {
        RateLimiter::for('shading-uploads', function (Request $request): Limit {
            return Limit::perMinute(
                max(1, (int) config('shading.rate_limit_uploads_per_minute', 10)),
            )->by($request->user()?->id ?? $request->ip());
        });

        RateLimiter::for('shading-gameplay', function (Request $request): Limit {
            return Limit::perMinute(
                max(1, (int) config('shading.rate_limit_gameplay_per_minute', 60)),
            )->by($request->user()?->id ?? $request->ip());
        });

        RateLimiter::for('tracing-uploads', function (Request $request): Limit {
            return Limit::perMinute(
                max(1, (int) config('tracing.rate_limit_uploads_per_minute', 20)),
            )->by($request->user()?->id ?? $request->ip());
        });

        RateLimiter::for('voice-verify', function (Request $request): Limit {
            return Limit::perMinute(
                max(1, (int) config('voice.rate_limit_per_minute', 20)),
            )->by($request->user()?->id ?? $request->ip());
        });

        RateLimiter::for('guest-auth', function (Request $request): Limit {
            return Limit::perMinute(10)->by($request->ip());
        });

        RateLimiter::for('sync-events', function (Request $request): Limit {
            return Limit::perMinute(30)->by($request->user()?->id ?? $request->ip());
        });
    }
}
