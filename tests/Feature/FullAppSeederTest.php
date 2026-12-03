<?php

namespace Tests\Feature;

use App\Enums\GameQueueStatus;
use App\Enums\SkillScoreEventType;
use App\Models\Diagnosis;
use App\Models\GameHistory;
use App\Models\GameScore;
use App\Models\OnboardingAnswer;
use App\Models\OnboardingChoiceScore;
use App\Models\OnboardingQuestion;
use App\Models\PaymentTracking;
use App\Models\Score;
use App\Models\SkillScoreHistory;
use App\Models\User;
use App\Models\UserGameQueue;
use Database\Seeders\FullAppSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class FullAppSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_seeds_complete_demo_data_for_main_journey(): void
    {
        $this->seed(FullAppSeeder::class);

        $premiumUser = User::query()->where('email', 'parent.premium@example.com')->first();
        $freeUser = User::query()->where('email', 'parent.free@example.com')->first();

        $this->assertNotNull($premiumUser);
        $this->assertNotNull($freeUser);
        $this->assertTrue($premiumUser->onboarded);
        $this->assertFalse($freeUser->onboarded);

        $this->assertDatabaseHas('users', [
            'email' => 'admin@mail.com',
            'is_admin' => true,
        ]);
        $this->assertDatabaseHas('users', [
            'email' => 'test@example.com',
        ]);

        $profile = $premiumUser->userProfile()->first();

        $this->assertNotNull($profile);
        $this->assertSame('medium', $profile->sensory_sensitivity);
        $this->assertSame('high', $profile->domain_confidence['attention']);

        if (Schema::hasTable('diagnoses')) {
            $this->assertGreaterThan(0, Diagnosis::query()->where('user_id', $premiumUser->id)->count());
        }
        $this->assertSame(10, OnboardingQuestion::query()->count());
        $this->assertGreaterThan(0, OnboardingChoiceScore::query()->count());
        $this->assertSame(
            OnboardingQuestion::query()->count(),
            OnboardingAnswer::query()->where('user_id', $premiumUser->id)->count(),
        );

        $this->assertGreaterThan(0, Score::query()->where('user_id', $premiumUser->id)->count());
        $this->assertGreaterThan(0, GameScore::query()->where('user_id', $premiumUser->id)->count());
        $this->assertGreaterThan(0, GameHistory::query()->where('user_id', $premiumUser->id)->count());
        $this->assertGreaterThan(0, SkillScoreHistory::query()->where('user_id', $premiumUser->id)->count());

        $this->assertDatabaseHas('skill_score_histories', [
            'user_id' => $premiumUser->id,
            'event_type' => SkillScoreEventType::Onboarding->value,
        ]);
        $this->assertDatabaseHas('skill_score_histories', [
            'user_id' => $premiumUser->id,
            'event_type' => SkillScoreEventType::Award->value,
        ]);
        $this->assertDatabaseHas('skill_score_histories', [
            'user_id' => $premiumUser->id,
            'event_type' => SkillScoreEventType::Regression->value,
        ]);

        $this->assertDatabaseHas('user_game_queues', [
            'user_id' => $premiumUser->id,
            'status' => GameQueueStatus::Completed->value,
        ]);
        $this->assertDatabaseHas('user_game_queues', [
            'user_id' => $premiumUser->id,
            'status' => GameQueueStatus::Pending->value,
        ]);

        $this->assertDatabaseHas('payment_trackings', [
            'user_id' => $premiumUser->id,
            'plan_type' => 'premium',
            'is_active' => true,
        ]);
    }

    public function test_it_can_run_multiple_times_without_creating_duplicates_for_unique_entities(): void
    {
        $this->seed(FullAppSeeder::class);
        $this->seed(FullAppSeeder::class);

        $this->assertSame(1, User::query()->where('email', 'admin@mail.com')->count());
        $this->assertSame(1, User::query()->where('email', 'test@example.com')->count());
        $this->assertSame(1, User::query()->where('email', 'parent.premium@example.com')->count());
        $this->assertSame(1, User::query()->where('email', 'parent.free@example.com')->count());

        $premiumUser = User::query()->where('email', 'parent.premium@example.com')->firstOrFail();

        $this->assertSame(1, PaymentTracking::query()
            ->where('user_id', $premiumUser->id)
            ->where('plan_type', 'premium')
            ->count());

        $queueEntries = UserGameQueue::query()
            ->where('user_id', $premiumUser->id)
            ->get()
            ->map(function (UserGameQueue $entry): string {
                $status = $entry->status instanceof GameQueueStatus
                    ? $entry->status->value
                    : (string) $entry->status;

                return $entry->game_id.'-'.$status;
            });

        $this->assertSame($queueEntries->count(), $queueEntries->unique()->count());
    }
}
