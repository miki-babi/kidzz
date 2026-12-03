<?php

namespace App\Support;

use App\Enums\GameEngine;
use App\Models\Game;
use App\Models\GameScore;
use App\Models\User;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class GamePlayPayload
{
    /**
     * Build the Inertia-identical play payload for a game shell.
     *
     * @return array{
     *     id: int,
     *     name: string,
     *     description: string|null,
     *     category: string|null,
     *     routePath: string,
     *     engine: string,
     *     imagePath: string|null,
     *     hints: list<mixed>,
     *     has_hints: bool,
     *     hint_used: bool,
     *     matching: array<string, mixed>|null,
     *     emotions: array<string, mixed>|null,
     *     shading: array<string, mixed>|null,
     *     tracing: array<string, mixed>|null,
     *     story: array<string, mixed>|null,
     *     speech: array<string, mixed>|null,
     *     voice: array<string, mixed>
     * }
     */
    public static function build(Game $game, ?User $user = null): array
    {
        $hintUsed = false;

        if ($user !== null) {
            $hintUsed = (bool) GameScore::query()
                ->where('user_id', $user->id)
                ->where('game_id', $game->id)
                ->value('hint_used');
        }

        $engine = $game->engine ?? GameEngine::Matching;
        $publishedShadingVersion = $engine === GameEngine::Shading
            ? $game->publishedVersion()->first()
            : null;
        $shading = $engine === GameEngine::Shading
            ? ShadingConfigPresenter::toPlayPayload($publishedShadingVersion)
            : null;

        if ($engine === GameEngine::Shading && $shading === null) {
            throw new NotFoundHttpException;
        }

        $publishedTracingVersion = $engine === GameEngine::Tracing
            ? $game->publishedVersion()->first()
            : null;
        $tracing = $engine === GameEngine::Tracing
            ? TracingConfigPresenter::toPlayPayload($publishedTracingVersion)
            : null;

        if ($engine === GameEngine::Tracing && $tracing === null) {
            throw new NotFoundHttpException;
        }

        return [
            'id' => $game->id,
            'name' => $game->name,
            'description' => $game->description,
            'category' => $game->category,
            'routePath' => $game->routePath,
            'engine' => $engine->value,
            'imagePath' => $game->thumbnail,
            'hints' => is_array($game->hints) ? $game->hints : [],
            'has_hints' => true,
            'hint_used' => $hintUsed,
            'matching' => $engine === GameEngine::Matching
                ? MatchingConfigPresenter::toPlayPayload($game->matching_config)
                : null,
            'emotions' => $engine === GameEngine::Emotions
                ? EmotionsConfigPresenter::toPlayPayload($game->emotions_config)
                : null,
            'shading' => $shading,
            'tracing' => $tracing,
            'story' => $engine === GameEngine::Story
                ? StoryConfigPresenter::toPlayPayload($game->story_config)
                : null,
            'speech' => $engine === GameEngine::Speech
                ? SpeechConfigPresenter::toPlayPayload($game->speech_config)
                : null,
            'voice' => VoiceConfigPresenter::toPlayPayload($game->voice_config),
        ];
    }
}
