<?php

namespace Database\Seeders;

use App\Enums\GameEngine;
use App\Enums\GameLevel;
use App\Enums\GameStatus;
use App\Enums\GameVersionState;
use App\Models\Game;
use App\Models\GameRegion;
use App\Models\GameVersion;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class ShadingDemoSeeder extends Seeder
{
    public function run(): void
    {
        $disk = Storage::disk((string) config('shading.disk', 'public'));
        $width = 512;
        $height = 512;
        $base = 'shading/demo/v1';
        $artworkPath = "{$base}/garden-artwork.png";
        $previewPath = "{$base}/garden-gameplay.png";
        $thumbnailPath = "{$base}/garden-thumbnail.png";
        $maskPath = "{$base}/garden-mask.png";

        $artwork = $this->createArtwork($width, $height);
        $mask = $this->createMask($width, $height);
        $thumbnail = $this->createThumbnail($artwork, 256);

        $disk->put($artworkPath, $this->encodePng($artwork));
        $disk->put($previewPath, $this->encodePng($artwork));
        $disk->put($thumbnailPath, $this->encodePng($thumbnail));
        $disk->put($maskPath, $this->encodePng($mask));

        imagedestroy($artwork);
        imagedestroy($thumbnail);
        imagedestroy($mask);

        $fineMotor = Skill::query()->where('slug', 'fine-motor')->first();
        $colorRecognition = Skill::query()
            ->where('slug', 'color-recognition')
            ->first();
        $admin = User::query()->where('is_admin', true)->first();

        $targetSkills = collect([$fineMotor, $colorRecognition])
            ->filter()
            ->map(fn (Skill $skill): array => [
                'skill_id' => $skill->id,
                'score_range' => '0-100',
            ])
            ->values()
            ->all();
        $skillAwards = collect([$fineMotor, $colorRecognition])
            ->filter()
            ->map(fn (Skill $skill): array => [
                'skill_id' => $skill->id,
                'award' => 5,
            ])
            ->values()
            ->all();

        $game = Game::query()->updateOrCreate(
            ['routePath' => 'shade-the-garden'],
            [
                'name' => 'Shade the Garden',
                'description' => 'Shade the sunny sky blue and the garden green.',
                'category' => 'Fine Motor',
                'engine' => GameEngine::Shading,
                'imagePath' => $thumbnailPath,
                'status' => GameStatus::Active,
                'level' => GameLevel::One,
                'min_age' => 3,
                'max_age' => 9,
                'target_skills' => $targetSkills,
                'skill_awards' => $skillAwards,
                'hints' => [
                    'Use blue above the garden line.',
                    'Use green below the garden line.',
                ],
                'created_by' => $admin?->id,
            ],
        );

        $settings = [
            'allowUndo' => true,
            'allowEraser' => true,
            'allowHints' => true,
            'palette' => ['#3b82f6', '#22c55e', '#facc15', '#ef4444'],
            'brushSizes' => [12, 24, 40, 64],
            'defaultBrushSize' => 40,
        ];
        $rewards = ['starThresholds' => [70, 85, 95]];
        $existingVersion = GameVersion::query()
            ->where('game_id', $game->id)
            ->where('version', 1)
            ->first();

        if ($existingVersion?->isPublished()) {
            return;
        }

        $version = GameVersion::query()->updateOrCreate(
            [
                'game_id' => $game->id,
                'version' => 1,
            ],
            [
                'state' => GameVersionState::Draft,
                'revision' => 1,
                'width' => $width,
                'height' => $height,
                'original_artwork_path' => $artworkPath,
                'preview_artwork_path' => $previewPath,
                'thumbnail_path' => $thumbnailPath,
                'mask_path' => $maskPath,
                'editor_state' => [
                    'regions' => [
                        $this->editorRegion(
                            'sky',
                            'Sky',
                            '#010000',
                            '#3b82f6',
                            0,
                            0,
                            $width,
                            intdiv($height, 2),
                        ),
                        $this->editorRegion(
                            'garden',
                            'Garden',
                            '#000100',
                            '#22c55e',
                            0,
                            intdiv($height, 2),
                            $width,
                            $height,
                        ),
                    ],
                ],
                'settings' => $settings,
                'rewards' => $rewards,
                'difficulty_score' => 32.0,
                'difficulty_level' => 1,
                'created_by' => $admin?->id,
                'published_at' => null,
            ],
        );

        $regions = [
            [
                'key' => 'sky',
                'name' => 'Sky',
                'mask_color' => '#010000',
                'target_color' => '#3b82f6',
                'hint' => 'Shade the top half blue.',
                'sort_order' => 0,
                'bounds' => [
                    'minX' => 0,
                    'minY' => 0,
                    'maxX' => 511,
                    'maxY' => 255,
                ],
            ],
            [
                'key' => 'garden',
                'name' => 'Garden',
                'mask_color' => '#000100',
                'target_color' => '#22c55e',
                'hint' => 'Shade the bottom half green.',
                'sort_order' => 1,
                'bounds' => [
                    'minX' => 0,
                    'minY' => 256,
                    'maxX' => 511,
                    'maxY' => 511,
                ],
            ],
        ];

        foreach ($regions as $region) {
            GameRegion::query()->updateOrCreate(
                [
                    'game_version_id' => $version->id,
                    'key' => $region['key'],
                ],
                [
                    'name' => $region['name'],
                    'mask_color' => $region['mask_color'],
                    'target_color' => $region['target_color'],
                    'required' => true,
                    'required_coverage' => 0.7,
                    'color_tolerance' => 45,
                    'hint' => $region['hint'],
                    'points' => 10,
                    'sort_order' => $region['sort_order'],
                    'pixel_count' => 131072,
                    'bounds_json' => $region['bounds'],
                ],
            );
        }

        $definitionRegions = collect($regions)->map(fn (array $region): array => [
            'key' => $region['key'],
            'name' => $region['name'],
            'maskColor' => $region['mask_color'],
            'targetColor' => $region['target_color'],
            'required' => true,
            'requiredCoverage' => 0.7,
            'colorTolerance' => 45,
            'hint' => $region['hint'],
            'points' => 10,
            'sortOrder' => $region['sort_order'],
            'pixelCount' => 131072,
            'bounds' => $region['bounds'],
        ])->values()->all();

        $version->update([
            'state' => GameVersionState::Published,
            'published_at' => now(),
            'definition_json' => [
                'version' => 1,
                'width' => $width,
                'height' => $height,
                'regions' => $definitionRegions,
                'settings' => $settings,
                'rewards' => $rewards,
                'difficultyScore' => 32.0,
                'difficultyLevel' => 1,
                'edgeComplexity' => 0.01,
            ],
        ]);
    }

    /**
     * @param  positive-int  $width
     * @param  positive-int  $height
     */
    private function createArtwork(int $width, int $height): \GdImage
    {
        $image = imagecreatetruecolor($width, $height);
        assert($image !== false);
        $white = imagecolorallocate($image, 255, 255, 255);
        $black = imagecolorallocate($image, 24, 32, 51);
        $yellow = imagecolorallocate($image, 254, 240, 138);
        $flower = imagecolorallocate($image, 251, 207, 232);
        assert($white !== false && $black !== false && $yellow !== false && $flower !== false);
        imagefilledrectangle($image, 0, 0, $width - 1, $height - 1, $white);
        imagesetthickness($image, 5);
        imageline($image, 0, 256, 511, 256, $black);
        imagefilledellipse($image, 420, 90, 80, 80, $yellow);
        imageellipse($image, 420, 90, 80, 80, $black);

        foreach ([120, 256, 390] as $x) {
            imageline($image, $x, 430, $x, 330, $black);
            imagefilledellipse($image, $x, 320, 58, 58, $flower);
            imageellipse($image, $x, 320, 58, 58, $black);
        }

        imagerectangle($image, 1, 1, $width - 2, $height - 2, $black);

        return $image;
    }

    /**
     * @param  positive-int  $width
     * @param  positive-int  $height
     */
    private function createMask(int $width, int $height): \GdImage
    {
        $mask = imagecreatetruecolor($width, $height);
        assert($mask !== false);
        imagealphablending($mask, false);
        imagesavealpha($mask, true);
        $sky = imagecolorallocatealpha($mask, 1, 0, 0, 0);
        $garden = imagecolorallocatealpha($mask, 0, 1, 0, 0);
        assert($sky !== false && $garden !== false);
        imagefilledrectangle($mask, 0, 0, $width - 1, 255, $sky);
        imagefilledrectangle($mask, 0, 256, $width - 1, $height - 1, $garden);

        return $mask;
    }

    /**
     * @param  positive-int  $size
     */
    private function createThumbnail(\GdImage $source, int $size): \GdImage
    {
        $thumbnail = imagecreatetruecolor($size, $size);
        assert($thumbnail !== false);
        imagecopyresampled(
            $thumbnail,
            $source,
            0,
            0,
            0,
            0,
            $size,
            $size,
            imagesx($source),
            imagesy($source),
        );

        return $thumbnail;
    }

    private function encodePng(\GdImage $image): string
    {
        ob_start();
        imagepng($image);

        return (string) ob_get_clean();
    }

    /**
     * @return array<string, mixed>
     */
    private function editorRegion(
        string $key,
        string $name,
        string $maskColor,
        string $targetColor,
        int $minX,
        int $minY,
        int $maxX,
        int $maxY,
    ): array {
        return [
            'key' => $key,
            'name' => $name,
            'maskColor' => $maskColor,
            'targetColor' => $targetColor,
            'required' => true,
            'requiredCoverage' => 0.7,
            'colorTolerance' => 45,
            'hint' => null,
            'points' => 10,
            'sortOrder' => $key === 'sky' ? 0 : 1,
            'commands' => [[
                'type' => 'polygon',
                'points' => [
                    ['x' => $minX, 'y' => $minY],
                    ['x' => $maxX, 'y' => $minY],
                    ['x' => $maxX, 'y' => $maxY],
                    ['x' => $minX, 'y' => $maxY],
                ],
            ]],
        ];
    }
}
