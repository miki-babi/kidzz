<?php

namespace App\Support;

use App\Models\Game;
use App\Models\GameVersion;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Facades\Storage;

class TracingConfigPresenter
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
        $disk = Storage::disk((string) config('tracing.disk', 'public'));
        $rounds = [];

        foreach ($definition['rounds'] ?? [] as $round) {
            if (! is_array($round)) {
                continue;
            }

            $artworkPath = (string) ($round['artworkPath'] ?? '');
            $rounds[] = [
                'id' => (string) ($round['id'] ?? ''),
                'label' => (string) ($round['label'] ?? ''),
                'voice' => VoiceConfigPresenter::resolveLocalizedAudio($round['voice'] ?? null),
                'artworkUrl' => self::url($disk, $artworkPath),
                'artworkPath' => $artworkPath,
                'width' => (int) ($round['width'] ?? 100),
                'height' => (int) ($round['height'] ?? 100),
                'viewBox' => $round['viewBox'] ?? [0, 0, 100, 100],
                'strokes' => array_values(array_map(
                    function (mixed $stroke): array {
                        $stroke = is_array($stroke) ? $stroke : [];

                        return [
                            'id' => (string) ($stroke['id'] ?? ''),
                            'width' => (float) ($stroke['width'] ?? 14),
                            'waypoints' => array_values(array_map(
                                fn (mixed $point): array => [
                                    'x' => (float) (is_array($point) ? ($point['x'] ?? 0) : 0),
                                    'y' => (float) (is_array($point) ? ($point['y'] ?? 0) : 0),
                                ],
                                is_array($stroke['waypoints'] ?? null) ? $stroke['waypoints'] : [],
                            )),
                        ];
                    },
                    is_array($round['strokes'] ?? null) ? $round['strokes'] : [],
                )),
            ];
        }

        return [
            'gameVersionId' => $version->id,
            'version' => (int) ($definition['version'] ?? $version->version),
            'settings' => $definition['settings'] ?? $version->settings ?? ['hitRadius' => 12],
            'rounds' => $rounds,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function toBuilderPayload(Game $game, GameVersion $draft): array
    {
        $disk = Storage::disk((string) config('tracing.disk', 'public'));
        $editorState = is_array($draft->editor_state) ? $draft->editor_state : ['rounds' => []];
        $rounds = [];

        foreach ($editorState['rounds'] ?? [] as $round) {
            if (! is_array($round)) {
                continue;
            }

            $previewPath = isset($round['previewArtworkPath']) && is_string($round['previewArtworkPath'])
                ? $round['previewArtworkPath']
                : null;
            $originalPath = isset($round['originalArtworkPath']) && is_string($round['originalArtworkPath'])
                ? $round['originalArtworkPath']
                : null;
            $thumbPath = isset($round['thumbnailPath']) && is_string($round['thumbnailPath'])
                ? $round['thumbnailPath']
                : null;

            $rounds[] = [
                'id' => (string) ($round['id'] ?? ''),
                'label' => (string) ($round['label'] ?? ''),
                'sortOrder' => (int) ($round['sortOrder'] ?? 0),
                'voice' => [
                    'en' => self::url($disk, self::voicePath($round['voice'] ?? null, 'en')),
                    'am' => self::url($disk, self::voicePath($round['voice'] ?? null, 'am')),
                ],
                'width' => isset($round['width']) ? (int) $round['width'] : null,
                'height' => isset($round['height']) ? (int) $round['height'] : null,
                'originalArtworkUrl' => self::url($disk, $originalPath),
                'previewArtworkUrl' => self::url($disk, $previewPath),
                'thumbnailUrl' => self::url($disk, $thumbPath),
                'originalArtworkPath' => $originalPath,
                'previewArtworkPath' => $previewPath,
                'thumbnailPath' => $thumbPath,
                'strokes' => array_values(array_map(
                    function (mixed $stroke): array {
                        $stroke = is_array($stroke) ? $stroke : [];

                        return [
                            'id' => (string) ($stroke['id'] ?? ''),
                            'width' => (float) ($stroke['width'] ?? 14),
                            'waypoints' => array_values(array_map(
                                fn (mixed $point): array => [
                                    'x' => (float) (is_array($point) ? ($point['x'] ?? 0) : 0),
                                    'y' => (float) (is_array($point) ? ($point['y'] ?? 0) : 0),
                                ],
                                is_array($stroke['waypoints'] ?? null) ? $stroke['waypoints'] : [],
                            )),
                        ];
                    },
                    is_array($round['strokes'] ?? null) ? $round['strokes'] : [],
                )),
            ];
        }

        usort($rounds, fn (array $a, array $b): int => $a['sortOrder'] <=> $b['sortOrder']);

        return [
            'game' => [
                'id' => $game->id,
                'name' => $game->name,
                'routePath' => $game->routePath,
                'engine' => $game->engine?->value ?? 'tracing',
                'status' => $game->status?->value ?? 'draft',
                'level' => $game->level?->value ?? 1,
            ],
            'draft' => [
                'id' => $draft->id,
                'version' => $draft->version,
                'revision' => $draft->revision,
                'state' => $draft->state->value,
                'settings' => $draft->settings
                    ?? ($editorState['settings'] ?? ['hitRadius' => 12]),
                'rounds' => $rounds,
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

    private static function voicePath(mixed $voice, string $locale): ?string
    {
        if (! is_array($voice)) {
            return null;
        }

        $path = $voice[$locale] ?? null;

        return is_string($path) && $path !== '' ? $path : null;
    }
}
