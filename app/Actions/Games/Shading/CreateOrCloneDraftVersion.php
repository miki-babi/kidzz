<?php

namespace App\Actions\Games\Shading;

use App\Enums\GameEngine;
use App\Enums\GameVersionState;
use App\Models\Game;
use App\Models\GameRegion;
use App\Models\GameVersion;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CreateOrCloneDraftVersion
{
    public function handle(Game $game, User $user): GameVersion
    {
        if ($game->engine !== GameEngine::Shading) {
            throw ValidationException::withMessages([
                'game' => 'Draft versions can only be created for a shading game.',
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
                return $this->clonePublishedToDraft($latest->loadMissing('regions'), $user);
            }

            return GameVersion::query()->create([
                'game_id' => $locked->id,
                'version' => ($latest?->version ?? 0) + 1,
                'state' => GameVersionState::Draft,
                'revision' => 1,
                'editor_state' => ['regions' => []],
                'settings' => [
                    'allowUndo' => true,
                    'allowEraser' => true,
                    'allowHints' => true,
                    'palette' => [
                        '#ef4444',
                        '#f97316',
                        '#eab308',
                        '#22c55e',
                        '#3b82f6',
                        '#a855f7',
                        '#ec4899',
                        '#111827',
                        '#ffffff',
                    ],
                    'brushSizes' => [8, 16, 28, 40],
                    'defaultBrushSize' => 16,
                ],
                'rewards' => [
                    'starThresholds' => [70, 85, 95],
                ],
                'created_by' => $user->id,
            ]);
        });
    }

    private function clonePublishedToDraft(GameVersion $published, User $user): GameVersion
    {
        $draft = GameVersion::query()->create([
            'game_id' => $published->game_id,
            'version' => $published->version + 1,
            'state' => GameVersionState::Draft,
            'revision' => 1,
            'width' => $published->width,
            'height' => $published->height,
            'original_artwork_path' => $published->original_artwork_path,
            'preview_artwork_path' => $published->preview_artwork_path,
            'thumbnail_path' => $published->thumbnail_path,
            'mask_path' => $published->mask_path,
            'editor_state' => $published->editor_state,
            'settings' => $published->settings,
            'rewards' => $published->rewards,
            'definition_json' => null,
            'difficulty_score' => null,
            'difficulty_level' => null,
            'created_by' => $user->id,
            'published_at' => null,
        ]);

        foreach ($published->regions as $region) {
            GameRegion::query()->create([
                'game_version_id' => $draft->id,
                'key' => $region->key,
                'name' => $region->name,
                'mask_color' => $region->mask_color,
                'target_color' => $region->target_color,
                'required' => $region->required,
                'required_coverage' => $region->required_coverage,
                'color_tolerance' => $region->color_tolerance,
                'hint' => $region->hint,
                'points' => $region->points,
                'sort_order' => $region->sort_order,
                'pixel_count' => $region->pixel_count,
                'bounds_json' => $region->bounds_json,
            ]);
        }

        return $draft->load('regions');
    }
}
