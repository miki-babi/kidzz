<?php

namespace Database\Seeders;

use App\Enums\GameQueueStatus;
use App\Models\Diagnosis;
use App\Models\Game;
use App\Models\GameHistory;
use App\Models\GameScore;
use App\Models\OnboardingAnswer;
use App\Models\OnboardingChoiceScore;
use App\Models\OnboardingQuestion;
use App\Models\PaymentTracking;
use App\Models\Score;
use App\Models\Skill;
use App\Models\SkillScoreHistory;
use App\Models\User;
use App\Models\UserGameQueue;
use App\Models\UserProfile;
use App\Services\OnboardingScoreCalculator;
use App\Services\SkillScoreService;
use App\Services\UserGameQueueService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;

class FullAppSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            SkillSeeder::class,
            GameSeeder::class,
            OnboardingQuestionSeeder::class,
            AdminUserSeeder::class,
            ShadingDemoSeeder::class,
            StoryDemoSeeder::class,
        ]);

        $this->seedOnboardingChoiceScores();
        $this->seedDefaultUsers();

        $premiumUser = User::query()->where('email', 'parent.premium@example.com')->first();

        if ($premiumUser !== null) {
            $this->seedPremiumJourney($premiumUser);
        }
    }

    private function seedOnboardingChoiceScores(): void
    {
        $skillsBySlug = Skill::query()
            ->whereIn('slug', $this->allStepSkillSlugs())
            ->get()
            ->keyBy('slug');

        $questions = OnboardingQuestion::query()
            ->with('choices')
            ->orderBy('step_id')
            ->orderBy('order')
            ->get();

        foreach ($questions as $question) {
            if ($question->profile_key !== null || $question->choices->isEmpty()) {
                continue;
            }

            if ($question->step_id <= 0) {
                continue;
            }

            $slugs = $this->stepSkillMap()[$question->step_id] ?? ['attention'];
            $choices = $question->choices->sortBy('order')->values();

            foreach ($choices as $choiceIndex => $choice) {
                $baseScore = $this->baseScoreByChoicePosition($choiceIndex);

                foreach ($slugs as $slugIndex => $slug) {
                    /** @var Skill|null $skill */
                    $skill = $skillsBySlug->get($slug);

                    if ($skill === null) {
                        continue;
                    }

                    OnboardingChoiceScore::query()->updateOrCreate(
                        [
                            'choice_id' => $choice->id,
                            'skill_id' => $skill->id,
                        ],
                        [
                            'score' => max(1, $baseScore - ($slugIndex * 2)),
                        ],
                    );
                }
            }
        }
    }

    private function seedDefaultUsers(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'password' => 'password',
                'onboarded' => false,
                'is_admin' => false,
                'email_verified_at' => now(),
            ],
        );

        $premiumUser = User::query()->updateOrCreate(
            ['email' => 'parent.premium@example.com'],
            [
                'name' => 'Premium Parent',
                'password' => 'password',
                'onboarded' => true,
                'is_admin' => false,
                'email_verified_at' => now(),
            ],
        );

        UserProfile::query()->updateOrCreate(
            ['user_id' => $premiumUser->id],
            [
                'child_name' => 'Luna',
                'age' => 6,
                'gender' => 'female',
                'evaluated_status' => 'Formally evaluated',
                'speech_level' => 'Symbolic',
                'diagnosed_conditions' => ['Autism Spectrum Disorder'],
                'speaking_skills' => ['single words', 'short phrases'],
                'understanding_language' => ['simple instructions'],
                'recognition_skills' => ['basic emotions', 'common objects'],
                'understanding_concepts' => ['colors', 'matching'],
                'thinking_skills' => ['pattern follow-up'],
                'social_play_skills' => ['parallel play'],
                'interests' => ['animals', 'music'],
            ],
        );

        if (Schema::hasTable('diagnoses')) {
            Diagnosis::query()->where('user_id', $premiumUser->id)->delete();
            Diagnosis::query()->create([
                'user_id' => $premiumUser->id,
                'name' => 'Autism Spectrum Disorder',
                'description' => 'Seeded demo diagnosis for parent progress pages.',
            ]);
        }

        PaymentTracking::query()->updateOrCreate(
            [
                'user_id' => $premiumUser->id,
                'plan_type' => 'premium',
            ],
            [
                'is_active' => true,
                'starts_at' => now()->subDays(30),
                'expires_at' => now()->addDays(30),
                'payment_reference' => 'demo-premium-001',
                'notes' => 'Seeded premium subscription for demo user.',
            ],
        );

        $freeUser = User::query()->updateOrCreate(
            ['email' => 'parent.free@example.com'],
            [
                'name' => 'Free Parent',
                'password' => 'password',
                'onboarded' => false,
                'is_admin' => false,
                'email_verified_at' => now(),
            ],
        );

        PaymentTracking::query()->updateOrCreate(
            [
                'user_id' => $freeUser->id,
                'plan_type' => 'free',
            ],
            [
                'is_active' => true,
                'starts_at' => now()->subDays(7),
                'expires_at' => null,
                'payment_reference' => 'demo-free-001',
                'notes' => 'Seeded free plan for access control scenarios.',
            ],
        );
    }

    private function seedPremiumJourney(User $user): void
    {
        $this->resetUserDomainData($user);
        $this->seedOnboardingAnswers($user);

        /** @var OnboardingScoreCalculator $calculator */
        $calculator = app(OnboardingScoreCalculator::class);
        /** @var SkillScoreService $skillScoreService */
        $skillScoreService = app(SkillScoreService::class);
        /** @var UserGameQueueService $queueService */
        $queueService = app(UserGameQueueService::class);

        $skillScores = $calculator->calculate($user);
        $skillScoreService->syncFromOnboarding($user, $skillScores);

        $games = Game::query()
            ->orderBy('category')
            ->orderBy('name')
            ->get();

        $queueService->generateQueue($user, $games);

        $adaptiveGame = $this->configureAdaptiveGame();
        $regressionMultiplier = 2;
        $rawScore = 82;
        $adjustedScore = max(0, $rawScore - ($regressionMultiplier * (int) $adaptiveGame->score_regression));

        UserGameQueue::query()->updateOrCreate(
            [
                'user_id' => $user->id,
                'game_id' => $adaptiveGame->id,
                'status' => GameQueueStatus::Pending,
            ],
            [
                'position' => 1,
                'completed_at' => null,
            ],
        );

        $gameScore = GameScore::query()->create([
            'user_id' => $user->id,
            'game_id' => $adaptiveGame->id,
            'score' => $adjustedScore,
            'hint_used' => true,
            'hint_count' => 2,
            'retry_count' => 2,
            'regression_applied' => $regressionMultiplier,
        ]);

        $playedAt = now()->subHours(6);

        $history = GameHistory::query()->create([
            'user_id' => $user->id,
            'game_id' => $adaptiveGame->id,
            'game_score_id' => $gameScore->id,
            'played_at' => $playedAt,
            'duration' => 95,
            'session_score' => $adjustedScore,
            'hint_count' => 2,
            'retry_count' => 2,
            'regression_applied' => $regressionMultiplier,
        ]);

        $context = [
            'seeded' => true,
            'hint_count' => 2,
            'retry_count' => 2,
            'regression_multiplier' => $regressionMultiplier,
        ];

        $awardChanges = $skillScoreService->applyGameAwards(
            $user,
            $adaptiveGame,
            $adjustedScore,
            $context,
        );

        $regressionChanges = $skillScoreService->applyGameRegressions(
            $user,
            $adaptiveGame,
            $regressionMultiplier,
            $context,
        );

        $skillScoreService->persistSkillScoreHistories(
            $user,
            $adaptiveGame,
            $history,
            array_merge($awardChanges, $regressionChanges),
        );

        $queueService->markCompleted($user, $adaptiveGame);
        $queueService->generateQueue($user, $games);
    }

    private function resetUserDomainData(User $user): void
    {
        SkillScoreHistory::query()->where('user_id', $user->id)->delete();
        GameHistory::query()->where('user_id', $user->id)->delete();
        GameScore::query()->where('user_id', $user->id)->delete();
        UserGameQueue::query()->where('user_id', $user->id)->delete();
        Score::query()->where('user_id', $user->id)->delete();
        OnboardingAnswer::query()->where('user_id', $user->id)->delete();
    }

    private function seedOnboardingAnswers(User $user): void
    {
        $choiceIndexesByStep = [
            1 => 1,
            2 => 1,
            3 => 1,
            4 => 2,
        ];

        $profile = UserProfile::query()->where('user_id', $user->id)->first();

        $questions = OnboardingQuestion::query()
            ->with('choices')
            ->orderBy('step_id')
            ->orderBy('order')
            ->get();

        foreach ($questions as $question) {
            if ($question->profile_key === 'child_name') {
                OnboardingAnswer::query()->create([
                    'user_id' => $user->id,
                    'question_id' => $question->id,
                    'value' => $profile?->child_name ?? 'Luna',
                ]);

                continue;
            }

            if ($question->profile_key === 'gender') {
                $genderValue = $profile?->gender ?? 'female';
                $choice = $question->choices->firstWhere('value', $genderValue)
                    ?? $question->choices->sortBy('order')->first();

                if ($choice !== null) {
                    OnboardingAnswer::query()->create([
                        'user_id' => $user->id,
                        'question_id' => $question->id,
                        'choice_id' => $choice->id,
                    ]);
                }

                continue;
            }

            if ($question->step_id <= 0) {
                continue;
            }

            $choices = $question->choices->sortBy('order')->values();
            $targetChoiceIndex = $choiceIndexesByStep[$question->step_id] ?? 1;
            $choice = $choices->get($targetChoiceIndex) ?? $choices->last();

            if ($choice === null) {
                continue;
            }

            OnboardingAnswer::query()->create([
                'user_id' => $user->id,
                'question_id' => $question->id,
                'choice_id' => $choice->id,
            ]);
        }
    }

    private function configureAdaptiveGame(): Game
    {
        $game = Game::query()->where('routePath', 'emotions')->first()
            ?? Game::query()->orderBy('id')->firstOrFail();

        $skillIds = Skill::query()
            ->whereIn('slug', ['social', 'communication', 'attention'])
            ->pluck('id', 'slug');

        $skillRegressions = [];

        foreach (['social', 'communication', 'attention'] as $slug) {
            $skillId = $skillIds->get($slug);

            if ($skillId === null) {
                continue;
            }

            $skillRegressions[] = [
                'skill_id' => (int) $skillId,
                'regression' => 2,
            ];
        }

        $game->update([
            'hints' => [
                'Look at the eyes first.',
                'Think about how the character might feel.',
            ],
            'hint_penalty_threshold' => 2,
            'retry_penalty_threshold' => 2,
            'score_regression' => 2,
            'skill_regressions' => $skillRegressions,
        ]);

        return $game->fresh();
    }

    /**
     * @return array<int, list<string>>
     */
    private function stepSkillMap(): array
    {
        return [
            1 => ['communication', 'language', 'social-interaction'],
            2 => ['attention', 'matching', 'social'],
            3 => ['matching', 'memory', 'sequencing'],
            4 => ['social', 'cause-effect', 'hygiene'],
        ];
    }

    /**
     * @return list<string>
     */
    private function allStepSkillSlugs(): array
    {
        return collect($this->stepSkillMap())
            ->flatten()
            ->unique()
            ->values()
            ->all();
    }

    private function baseScoreByChoicePosition(int $position): int
    {
        return match (true) {
            $position <= 0 => 4,
            $position === 1 => 8,
            default => 12,
        };
    }
}
