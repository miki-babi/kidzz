<?php

namespace App\Actions\Games\Tracing;

use App\Enums\GameEngine;
use App\Enums\GameVersionState;
use App\Models\Game;
use App\Models\GameVersion;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CreateOrCloneDraftVersion
{
    public function handle(Game $game, User $user): GameVersion
    {
        if ($game->engine !== GameEngine::Tracing) {
            throw ValidationException::withMessages([
                'game' => 'Draft versions can only be created for a tracing game.',
            ]);
        }

        return DB::transaction(function () use ($game, $user): GameVersion {
            $locked = Game::query()->whereKey($game->id)->lockForUpdate()->firstOrFail();

            $draft = $locked->versions()->draft()->orderByDesc('version')->first();

            if ($draft instanceof GameVersion) {
                return $draft;
            }

            $latest = $locked->versions()->orderByDesc('version')->first();

            if ($latest instanceof GameVersion && $latest->isPublished()) {
                return $this->clonePublishedToDraft($latest, $user);
            }

            return GameVersion::query()->create([
                'game_id' => $locked->id,
                'version' => ($latest?->version ?? 0) + 1,
                'state' => GameVersionState::Draft,
                'revision' => 1,
                'editor_state' => [
                    'rounds' => [],
                    'settings' => [
                        'hitRadius' => 12,
                    ],
                ],
                'settings' => [
                    'hitRadius' => 12,
                ],
                'rewards' => null,
                'created_by' => $user->id,
            ]);
        });
    }

    private function clonePublishedToDraft(GameVersion $published, User $user): GameVersion
    {
        return GameVersion::query()->create([
            'game_id' => $published->game_id,
            'version' => $published->version + 1,
            'state' => GameVersionState::Draft,
            'revision' => 1,
            'width' => $published->width,
            'height' => $published->height,
            'original_artwork_path' => $published->original_artwork_path,
            'preview_artwork_path' => $published->preview_artwork_path,
            'thumbnail_path' => $published->thumbnail_path,
            'mask_path' => null,
            'editor_state' => $published->editor_state ?? [
                'rounds' => [],
                'settings' => ['hitRadius' => 12],
            ],
            'settings' => $published->settings ?? ['hitRadius' => 12],
            'rewards' => $published->rewards,
            'definition_json' => null,
            'difficulty_score' => null,
            'difficulty_level' => null,
            'created_by' => $user->id,
            'published_at' => null,
        ]);
    }
}
