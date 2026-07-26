<?php

namespace App\Support;

use App\Models\Game;
use App\Models\GameVersion;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Facades\Storage;

class ShadingConfigPresenter
{
    /**
     * @return array<string, mixed>|null
     */
    public static function toPlayPayload(?GameVersion $version): ?array
    {
        if ($version === null || ! $version->isPublished() || ! is_array($version->definition_json)) {
            return null;
        }

        $definition = $version->definition_json;
        $disk = Storage::disk((string) config('shading.disk', 'public'));

        return [
            'gameVersionId' => $version->id,
            'version' => (int) ($definition['version'] ?? $version->version),
            'width' => (int) ($definition['width'] ?? $version->width),
            'height' => (int) ($definition['height'] ?? $version->height),
            'artworkUrl' => self::url(
                $disk,
                (string) ($definition['artworkPath'] ?? $version->preview_artwork_path),
            ),
            'maskUrl' => self::url(
                $disk,
                (string) ($definition['maskPath'] ?? $version->mask_path),
            ),
            'regions' => $definition['regions'] ?? [],
            'settings' => $definition['settings'] ?? $version->settings ?? [],
            'rewards' => $definition['rewards']
                ?? $version->rewards
                ?? ['starThresholds' => [70, 85, 95]],
            'difficultyScore' => isset($definition['difficultyScore'])
                ? (float) $definition['difficultyScore']
                : ($version->difficulty_score !== null ? (float) $version->difficulty_score : null),
            'difficultyLevel' => $definition['difficultyLevel'] ?? $version->difficulty_level,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function toBuilderPayload(Game $game, GameVersion $draft): array
    {
        $disk = Storage::disk((string) config('shading.disk', 'public'));

        return [
            'game' => [
                'id' => $game->id,
                'name' => $game->name,
                'routePath' => $game->routePath,
                'engine' => $game->engine?->value ?? 'shading',
                'status' => $game->status?->value ?? 'draft',
                'level' => $game->level?->value ?? 1,
            ],
            'draft' => [
                'id' => $draft->id,
                'version' => $draft->version,
                'revision' => $draft->revision,
                'state' => $draft->state->value,
                'width' => $draft->width,
                'height' => $draft->height,
                'originalArtworkUrl' => self::url($disk, $draft->original_artwork_path),
                'previewArtworkUrl' => self::url($disk, $draft->preview_artwork_path),
                'thumbnailUrl' => self::url($disk, $draft->thumbnail_path),
                'maskUrl' => self::url($disk, $draft->mask_path),
                'editorState' => $draft->editor_state ?? ['regions' => []],
                'settings' => $draft->settings ?? [],
                'rewards' => $draft->rewards ?? ['starThresholds' => [70, 85, 95]],
                'difficultyScore' => $draft->difficulty_score,
                'difficultyLevel' => $draft->difficulty_level,
                'regions' => $draft->regions->map(fn ($region) => [
                    'key' => $region->key,
                    'name' => $region->name,
                    'maskColor' => $region->mask_color,
                    'targetColor' => $region->target_color,
                    'required' => $region->required,
                    'requiredCoverage' => $region->required_coverage,
                    'colorTolerance' => $region->color_tolerance,
                    'hint' => $region->hint,
                    'points' => $region->points,
                    'sortOrder' => $region->sort_order,
                    'pixelCount' => $region->pixel_count,
                    'bounds' => $region->bounds_json,
                ])->values()->all(),
            ],
        ];
    }

    private static function url(FilesystemAdapter $disk, ?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        return $disk->url($path);
    }
}
