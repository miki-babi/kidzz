<?php

namespace App\Support;

use App\Models\Game;
use App\Models\OnboardingQuestion;
use App\Models\Skill;
use Illuminate\Support\Facades\Log;
use Throwable;

class SyncCatalogPayload
{
    /**
     * Full content bundle for on-device play + scoring. Keyed by stable
     * identifiers (routePath / profile_key / slug) — never server ids alone.
     *
     * @return array<string, mixed>
     */
    public static function toArray(): array
    {
        return [
            'games' => self::games(),
            'skills' => self::skills(),
            'onboarding_map' => self::onboardingMap(),
            'audio' => AudioConfigPresenter::toApiPayload(),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function games(): array
    {
        $games = Game::query()
            ->mobilePlayable()
            ->with('publishedVersion')
            ->orderBy('category')
            ->orderBy('name')
            ->get();

        $payload = [];

        foreach ($games as $game) {
            try {
                $play = GamePlayPayload::build($game);
            } catch (Throwable $exception) {
                Log::warning('Skipping unplayable game in sync catalog.', [
                    'game_id' => $game->id,
                    'error' => $exception->getMessage(),
                ]);

                continue;
            }

            // User-specific fields are meaningless in a shared content bundle —
            // the device tracks hint usage locally.
            $play['hint_used'] = false;

            $payload[] = [
                ...$play,
                'min_age' => $game->min_age,
                'max_age' => $game->max_age,
                'level' => $game->level?->value,
                'target_skills' => $game->target_skills ?? [],
                'skill_awards' => $game->skill_awards ?? [],
                'skill_regressions' => $game->skill_regressions ?? [],
                'hint_penalty_threshold' => $game->hint_penalty_threshold,
                'retry_penalty_threshold' => $game->retry_penalty_threshold,
                'score_regression' => $game->score_regression,
                'difficulty_level' => $game->publishedVersion?->difficulty_level,
                'updated_at' => $game->updated_at?->toIso8601String(),
            ];
        }

        return $payload;
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function skills(): array
    {
        return Skill::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get()
            ->map(fn (Skill $skill): array => [
                'id' => $skill->id,
                'slug' => $skill->slug,
                'name' => $skill->name,
                'description' => $skill->description,
                'category' => $skill->category,
                'is_scored' => (bool) $skill->is_scored,
                'max_score' => (int) ($skill->max_score ?? 100),
            ])
            ->values()
            ->all();
    }

    /**
     * Onboarding config keyed by profile_key + choice value. Includes server
     * question/choice ids so synced clients can submit the legacy answer
     * format, plus the per-choice skill weights for local baseline scoring.
     *
     * @return array<string, mixed>
     */
    private static function onboardingMap(): array
    {
        $questions = OnboardingQuestion::query()
            ->with(['choices.choiceScores'])
            ->orderBy('step_id')
            ->orderBy('order')
            ->get();

        return [
            'questions' => $questions->map(fn (OnboardingQuestion $question): array => [
                'id' => $question->id,
                'profile_key' => $question->profile_key,
                'type' => $question->type?->value,
                'step_id' => $question->step_id,
                'affects_scoring' => (bool) ($question->affects_scoring ?? true),
                'choices' => $question->choices->map(fn ($choice): array => [
                    'id' => $choice->id,
                    'value' => $choice->value,
                    'skill_scores' => $choice->choiceScores->map(fn ($score): array => [
                        'skill_id' => $score->skill_id,
                        'score' => $score->score,
                    ])->values()->all(),
                ])->values()->all(),
            ])->values()->all(),
        ];
    }
}
