<?php

namespace Database\Seeders\Support;

use App\Enums\GameEngine;
use App\Enums\GameVersionState;
use App\Models\Game;
use App\Models\GameVersion;
use Illuminate\Support\Facades\Storage;

final class SeedTracingGameVersions
{
    /**
     * @param  list<array{
     *     id: string,
     *     label: string,
     *     outlinePath: string,
     *     strokes: list<array{id: string, width: float, waypoints: list<array{x: float, y: float}>}>
     * }>  $glyphs
     */
    public function handle(Game $game, array $glyphs): void
    {
        if ($game->engine !== GameEngine::Tracing) {
            return;
        }

        $existingVersion = GameVersion::query()
            ->where('game_id', $game->id)
            ->where('version', 1)
            ->first();

        if ($existingVersion !== null) {
            return;
        }

        $disk = Storage::disk((string) config('tracing.disk', 'public'));
        $rounds = [];
        $editorRounds = [];

        foreach (array_values($glyphs) as $index => $glyph) {
            $roundId = (string) $glyph['id'];
            $baseDir = "tracing/{$game->id}/v1/rounds/{$roundId}";
            $svgPath = "{$baseDir}/preview.svg";
            $thumbPath = "{$baseDir}/thumb.svg";
            $svg = $this->svgForOutline((string) $glyph['outlinePath'], (string) $glyph['label']);

            $disk->put($svgPath, $svg);
            $disk->put($thumbPath, $svg);

            $strokes = array_values(array_map(
                fn (array $stroke): array => [
                    'id' => (string) $stroke['id'],
                    'width' => (float) $stroke['width'],
                    'waypoints' => array_values(array_map(
                        fn (array $point): array => [
                            'x' => (float) $point['x'],
                            'y' => (float) $point['y'],
                        ],
                        $stroke['waypoints'],
                    )),
                ],
                $glyph['strokes'],
            ));

            $rounds[] = [
                'id' => $roundId,
                'label' => (string) $glyph['label'],
                'artworkPath' => $svgPath,
                'width' => 512,
                'height' => 512,
                'viewBox' => [0, 0, 100, 100],
                'strokes' => $strokes,
            ];

            $editorRounds[] = [
                'id' => $roundId,
                'label' => (string) $glyph['label'],
                'sortOrder' => $index,
                'originalArtworkPath' => $svgPath,
                'previewArtworkPath' => $svgPath,
                'thumbnailPath' => $thumbPath,
                'width' => 512,
                'height' => 512,
                'strokes' => $strokes,
            ];
        }

        $settings = ['hitRadius' => 12];

        GameVersion::query()->create([
            'game_id' => $game->id,
            'version' => 1,
            'state' => GameVersionState::Published,
            'revision' => 1,
            'thumbnail_path' => $editorRounds[0]['thumbnailPath'] ?? null,
            'editor_state' => [
                'rounds' => $editorRounds,
                'settings' => $settings,
            ],
            'settings' => $settings,
            'definition_json' => [
                'version' => 1,
                'settings' => $settings,
                'rounds' => $rounds,
            ],
            'published_at' => now(),
        ]);

        GameVersion::query()->create([
            'game_id' => $game->id,
            'version' => 2,
            'state' => GameVersionState::Draft,
            'revision' => 1,
            'thumbnail_path' => $editorRounds[0]['thumbnailPath'] ?? null,
            'editor_state' => [
                'rounds' => $editorRounds,
                'settings' => $settings,
            ],
            'settings' => $settings,
            'definition_json' => null,
            'published_at' => null,
        ]);

        if (
            $game->imagePath === null
            || str_starts_with((string) $game->imagePath, 'http')
        ) {
            $game->update([
                'imagePath' => $editorRounds[0]['thumbnailPath'] ?? $game->imagePath,
            ]);
        }
    }

    private function svgForOutline(string $outlinePath, string $label): string
    {
        $escapedLabel = htmlspecialchars($label, ENT_QUOTES | ENT_XML1);
        $escapedPath = htmlspecialchars($outlinePath, ENT_QUOTES | ENT_XML1);

        return <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512">
  <rect width="100" height="100" fill="#ffffff"/>
  <path d="{$escapedPath}" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>
  <text x="50" y="96" text-anchor="middle" font-size="6" fill="#64748b">{$escapedLabel}</text>
</svg>
SVG;
    }
}
