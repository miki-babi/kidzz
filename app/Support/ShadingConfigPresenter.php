<?php

namespace App\Support;

use App\Models\Game;
use App\Models\GameRegion;
use App\Models\GameVersion;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Collection;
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
            'referenceUrl' => self::url(
                $disk,
                (string) ($definition['referencePath'] ?? $version->reference_image_path),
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
                'voice' => VoiceConfigPresenter::toPlayPayload($game->voice_config),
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
                'referenceImageUrl' => self::url($disk, $draft->reference_image_path),
                'editorState' => self::mergeEditorState(
                    $draft->editor_state ?? ['regions' => []],
                    $draft->regions,
                ),
                'settings' => $draft->settings ?? [],
                'rewards' => $draft->rewards ?? ['starThresholds' => [70, 85, 95]],
                'difficultyScore' => $draft->difficulty_score,
                'difficultyLevel' => $draft->difficulty_level,
                'regions' => $draft->regions->map(fn (GameRegion $region) => [
                    'key' => $region->key,
                    'name' => $region->name,
                    'maskColor' => $region->mask_color,
                    'targetColor' => $region->target_color,
                    'required' => (bool) $region->required,
                    'requiredCoverage' => (float) $region->required_coverage,
                    'colorTolerance' => (int) $region->color_tolerance,
                    'hint' => $region->hint,
                    'points' => (int) $region->points,
                    'sortOrder' => (int) $region->sort_order,
                    'pixelCount' => (int) $region->pixel_count,
                    'bounds' => $region->bounds_json,
                ])->values()->all(),
            ],
        ];
    }

    /**
     * Editor state only persists geometry (key + commands) after FormRequest
     * validation. Rebuild full editor regions from game_regions metadata.
     *
     * @param  array<string, mixed>  $editorState
     * @param  Collection<int, GameRegion>  $regions
     * @return array{regions: list<array<string, mixed>>}
     */
    public static function mergeEditorState(array $editorState, Collection $regions): array
    {
        /** @var Collection<string, GameRegion> $metadataByKey */
        $metadataByKey = $regions->keyBy(fn (GameRegion $region): string => $region->key);
        $editorRegions = $editorState['regions'] ?? [];

        if (! is_array($editorRegions)) {
            $editorRegions = [];
        }

        $merged = [];

        foreach ($editorRegions as $editorRegion) {
            if (! is_array($editorRegion) || ! is_string($editorRegion['key'] ?? null)) {
                continue;
            }

            $key = $editorRegion['key'];
            $meta = $metadataByKey->get($key);
            $commands = is_array($editorRegion['commands'] ?? null)
                ? $editorRegion['commands']
                : [];

            if (! $meta instanceof GameRegion) {
                $merged[] = [
                    'key' => $key,
                    'commands' => $commands,
                ];

                continue;
            }

            $merged[] = [
                'key' => $meta->key,
                'name' => $meta->name,
                'maskColor' => $meta->mask_color,
                'targetColor' => $meta->target_color,
                'required' => (bool) $meta->required,
                'requiredCoverage' => (float) $meta->required_coverage,
                'colorTolerance' => (int) $meta->color_tolerance,
                'hint' => $meta->hint,
                'points' => (int) $meta->points,
                'sortOrder' => (int) $meta->sort_order,
                'commands' => $commands,
            ];
        }

        return ['regions' => $merged];
    }

    private static function url(FilesystemAdapter $disk, ?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        return $disk->url($path);
    }
}
