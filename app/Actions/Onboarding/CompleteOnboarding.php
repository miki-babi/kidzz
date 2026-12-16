<?php

namespace App\Actions\Onboarding;

use App\Enums\OnboardingQuestionType;
use App\Models\Diagnosis;
use App\Models\Game;
use App\Models\OnboardingAnswer;
use App\Models\OnboardingQuestion;
use App\Models\SyncedEvent;
use App\Models\User;
use App\Models\UserProfile;
use App\Services\OnboardingScoreCalculator;
use App\Services\SkillScoreService;
use App\Services\UserGameQueueService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CompleteOnboarding
{
    public function __construct(
        private OnboardingScoreCalculator $onboardingScoreCalculator,
        private SkillScoreService $skillScoreService,
        private UserGameQueueService $userGameQueueService,
    ) {}

    /**
     * @param  array{answers: list<array<string, mixed>>}  $validated
     * @param  string|null  $clientEventId  Ledger idempotency key for client-originated
     *                                      events; null means server-originated.
     */
    public function handle(User $user, array $validated, ?string $clientEventId = null): void
    {
        DB::transaction(function () use ($user, $validated, $clientEventId): void {
            OnboardingAnswer::query()->where('user_id', $user->id)->delete();

            $profileData = [];

            foreach ($validated['answers'] as $answer) {
                $question = OnboardingQuestion::query()->find($answer['question_id']);

                if ($question === null) {
                    continue;
                }

                match ($question->type) {
                    OnboardingQuestionType::SingleChoice => $this->storeSingleChoiceAnswer($user->id, $answer, $profileData),
                    OnboardingQuestionType::MultiChoice => $this->storeMultiChoiceAnswers($user->id, $answer, $profileData),
                    OnboardingQuestionType::Text, OnboardingQuestionType::Number => $this->storeValueAnswer($user->id, $answer, $profileData),
                };
            }

            $this->syncDiagnoses($user->id, $validated['answers']);
            $this->applyVisibilityRuleAnswers($user->id);

            $domainConfidence = $this->domainConfidence($user->id);

            if ($domainConfidence !== []) {
                $profileData['domain_confidence'] = $domainConfidence;
            }

            if ($profileData !== []) {
                UserProfile::query()->updateOrCreate(
                    ['user_id' => $user->id],
                    $profileData,
                );
            }

            $skillScores = $this->onboardingScoreCalculator->calculate($user);
            $this->skillScoreService->syncFromOnboarding($user, $skillScores);

            $games = Game::query()
                ->assignable()
                ->orderBy('category')
                ->orderBy('name')
                ->get();

            $this->userGameQueueService->generateQueue($user, $games);

            $user->update(['onboarded' => true]);

            SyncedEvent::query()->create([
                'user_id' => $user->id,
                'client_event_id' => $clientEventId ?? 'server-onboarding-'.$user->id.'-'.Str::uuid()->toString(),
                'type' => SyncedEvent::TYPE_ONBOARDING_COMPLETED,
                'payload' => ['answers' => $validated['answers']],
                'occurred_at' => now(),
            ]);
        });
    }

    /**
     * @param  array<string, mixed>  $answer
     * @param  array<string, mixed>  $profileData
     */
    private function storeSingleChoiceAnswer(int $userId, array $answer, array &$profileData): void
    {
        OnboardingAnswer::query()->create([
            'user_id' => $userId,
            'question_id' => $answer['question_id'],
            'choice_id' => $answer['choice_id'],
        ]);

        $this->mapProfileFields($answer['question_id'], $answer['choice_id'], null, $profileData);
    }

    /**
     * @param  array<string, mixed>  $answer
     * @param  array<string, mixed>  $profileData
     */
    private function storeMultiChoiceAnswers(int $userId, array $answer, array &$profileData): void
    {
        foreach ($answer['choice_ids'] ?? [] as $choiceId) {
            OnboardingAnswer::query()->create([
                'user_id' => $userId,
                'question_id' => $answer['question_id'],
                'choice_id' => $choiceId,
            ]);
        }
    }

    /**
     * @param  array<string, mixed>  $answer
     * @param  array<string, mixed>  $profileData
     */
    private function storeValueAnswer(int $userId, array $answer, array &$profileData): void
    {
        OnboardingAnswer::query()->create([
            'user_id' => $userId,
            'question_id' => $answer['question_id'],
            'value' => $answer['value'],
        ]);

        $this->mapProfileFields($answer['question_id'], null, $answer['value'], $profileData);
    }

    /**
     * @param  array<string, mixed>  $profileData
     */
    private function mapProfileFields(int $questionId, ?int $choiceId, ?string $value, array &$profileData): void
    {
        $question = OnboardingQuestion::query()->with('choices')->find($questionId);

        if ($question === null) {
            return;
        }

        if ($question->profile_key === 'child_name' && $value !== null) {
            $profileData['child_name'] = $value;

            return;
        }

        if ($question->type === OnboardingQuestionType::Text && str_contains(strtolower($question->question), 'name')) {
            $profileData['child_name'] = $value;

            return;
        }

        if ($question->type !== OnboardingQuestionType::SingleChoice || $choiceId === null) {
            return;
        }

        $choice = $question->choices->firstWhere('id', $choiceId);

        if ($choice === null) {
            return;
        }

        if ($question->profile_key === 'age' || $question->question === 'Age range') {
            $profileData['age'] = (int) $choice->value;

            return;
        }

        if ($question->profile_key === 'gender' || $question->question === 'Gender (optional)') {
            $profileData['gender'] = $choice->value;

            return;
        }

        if ($question->profile_key === 'sensory-sensitivity') {
            $profileData['sensory_sensitivity'] = $choice->value;

            return;
        }

        if ($question->profile_key === 'evaluated_status' || str_contains(strtolower($question->question), 'evaluated')) {
            $profileData['evaluated_status'] = $choice->label;

            return;
        }

        if ($question->profile_key === 'speech_level' || str_contains(strtolower($question->question), 'communicate')) {
            $profileData['speech_level'] = $choice->label;
        }
    }

    private function applyVisibilityRuleAnswers(int $userId): void
    {
        $answers = OnboardingAnswer::query()
            ->where('user_id', $userId)
            ->whereNotNull('choice_id')
            ->with(['choice', 'question'])
            ->get();

        $choiceValuesByProfileKey = $answers
            ->filter(fn (OnboardingAnswer $answer): bool => $answer->question?->profile_key !== null)
            ->mapWithKeys(fn (OnboardingAnswer $answer): array => [
                $answer->question->profile_key => $answer->choice?->value,
            ]);

        $conditionalQuestions = OnboardingQuestion::query()
            ->whereNotNull('visibility_rule')
            ->with('choices')
            ->get();

        foreach ($conditionalQuestions as $question) {
            $rule = $question->visibility_rule;

            if (! is_array($rule)) {
                continue;
            }

            $dependsOnProfileKey = $rule['depends_on_profile_key'] ?? null;

            if (! is_string($dependsOnProfileKey)) {
                continue;
            }

            $hideWhenChoiceValues = $rule['hide_when_choice_values'] ?? [];

            if (! is_array($hideWhenChoiceValues)) {
                continue;
            }

            if (! in_array($choiceValuesByProfileKey->get($dependsOnProfileKey), $hideWhenChoiceValues, true)) {
                continue;
            }

            $autoApply = $rule['auto_apply'] ?? [];
            $score = is_array($autoApply) ? ($autoApply['score'] ?? null) : null;

            if (! is_numeric($score)) {
                continue;
            }

            $choice = $question->choices->firstWhere('value', (string) $score);

            if ($choice === null) {
                continue;
            }

            OnboardingAnswer::query()
                ->where('user_id', $userId)
                ->where('question_id', $question->id)
                ->delete();

            OnboardingAnswer::query()->create([
                'user_id' => $userId,
                'question_id' => $question->id,
                'choice_id' => $choice->id,
            ]);
        }
    }

    /**
     * @return array<string, string>
     */
    private function domainConfidence(int $userId): array
    {
        $confidence = [];

        $answers = OnboardingAnswer::query()
            ->where('user_id', $userId)
            ->whereNotNull('choice_id')
            ->with(['choice', 'question'])
            ->get();

        foreach ($answers as $answer) {
            $question = $answer->question;

            if ($question === null || ! $question->affects_scoring || $question->profile_key === null) {
                continue;
            }

            $confidence[$question->profile_key] = $answer->choice?->is_provisional ? 'low' : 'high';
        }

        return $confidence;
    }

    /**
     * @param  list<array<string, mixed>>  $answers
     */
    private function syncDiagnoses(int $userId, array $answers): void
    {
        $diagnosisQuestion = OnboardingQuestion::query()
            ->where('type', OnboardingQuestionType::MultiChoice)
            ->where('question', 'like', '%diagnos%')
            ->first();

        if ($diagnosisQuestion === null) {
            return;
        }

        $answer = collect($answers)->firstWhere('question_id', $diagnosisQuestion->id);
        $choiceIds = $answer['choice_ids'] ?? [];

        Diagnosis::query()->where('user_id', $userId)->delete();

        if ($choiceIds === []) {
            return;
        }

        $choices = $diagnosisQuestion->choices()->whereIn('id', $choiceIds)->get();

        foreach ($choices as $choice) {
            Diagnosis::query()->create([
                'user_id' => $userId,
                'name' => $choice->label,
            ]);
        }
    }
}
